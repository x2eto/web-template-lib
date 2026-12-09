import assert from 'node:assert/strict';
import {join} from 'node:path';
import {after, before, beforeEach, test} from 'node:test';
import {PGlite} from '@electric-sql/pglite';
import {eq, sql} from 'drizzle-orm';
import {drizzle} from 'drizzle-orm/pglite';
import {migrate} from 'drizzle-orm/pglite/migrator';
import {processPaymentEventBatch} from '../../src/commerce/dispatch';
import {
  hasEntitlement,
  listEntitlements,
} from '../../src/commerce/entitlements';
import {applyPaymentEvent, recordPaymentEvent} from '../../src/commerce/events';
import {
  attachCheckout,
  createPendingOrder,
  findOrderByCheckoutId,
  listOrders,
} from '../../src/commerce/orders';
import {findSubscriptionByProviderId} from '../../src/commerce/subscriptions';
import {entitlementKeys, getOffer} from '../../src/config/offers';
import type {Database} from '../../src/db/client';
import {paymentEvent, schema, user} from '../../src/db/schema';
import {backoffMs, maxAttempts} from '../../src/lib/queue';

let client: PGlite;
let database: Database;

const lifetime = getOffer('lifetime')!;
const proYearly = getOffer('pro-yearly')!;
const paidAt = new Date('2026-01-01T00:00:00Z');

before(async () => {
  client = new PGlite();
  const db = drizzle(client, {schema});
  await migrate(db, {migrationsFolder: join(process.cwd(), 'drizzle')});
  database = db as unknown as Database;
});

after(async () => {
  await client.close();
});

beforeEach(async () => {
  await database.execute(
    sql`TRUNCATE entitlement, orders, subscription, payment_event, "user" CASCADE`,
  );
  await database
    .insert(user)
    .values({id: 'u1', name: 'Ada', email: 'ada@example.com'});
});

async function orderFor(offer: typeof lifetime, checkoutId: string) {
  const order = await createPendingOrder(
    {userId: 'u1', offer, provider: 'stripe'},
    database,
  );
  await attachCheckout(order.id, {providerCheckoutId: checkoutId}, database);
  return order;
}

test('a completed one-time checkout pays the order and grants the licence', async () => {
  const order = await orderFor(lifetime, 'cs_one_time');
  const {duplicate} = await recordPaymentEvent(
    {
      provider: 'stripe',
      providerEventId: 'evt_1',
      occurredAt: paidAt,
      event: {type: 'checkout.completed', checkoutId: 'cs_one_time'},
    },
    database,
  );
  assert.equal(duplicate, false);

  const result = await processPaymentEventBatch({database});
  assert.deepEqual(result, {claimed: 1, applied: 1, failed: 0});

  const stored = await findOrderByCheckoutId('stripe', 'cs_one_time', database);
  assert.equal(stored?.status, 'paid');
  assert.equal(stored?.paidAt?.toISOString(), paidAt.toISOString());
  assert.equal(stored?.amountCents, 24900);
  assert.equal(order.status, 'pending');

  assert.equal(
    await hasEntitlement('u1', entitlementKeys.softwareLicense, {database}),
    true,
  );
  assert.equal(
    await hasEntitlement('u1', entitlementKeys.softwareUpdates, {database}),
    true,
  );
});

test('a provider event delivered twice is stored once', async () => {
  await orderFor(lifetime, 'cs_one_time');
  const input = {
    provider: 'stripe' as const,
    providerEventId: 'evt_1',
    occurredAt: paidAt,
    event: {type: 'checkout.completed' as const, checkoutId: 'cs_one_time'},
  };

  const first = await recordPaymentEvent(input, database);
  const second = await recordPaymentEvent(input, database);

  assert.equal(first.duplicate, false);
  assert.equal(second.duplicate, true);
  assert.equal(first.row.id, second.row.id);
  const rows = await database.select().from(paymentEvent);
  assert.equal(rows.length, 1);
});

test('replaying a completion does not pay or grant twice', async () => {
  await orderFor(lifetime, 'cs_one_time');
  const {row} = await recordPaymentEvent(
    {
      provider: 'stripe',
      providerEventId: 'evt_1',
      occurredAt: paidAt,
      event: {type: 'checkout.completed', checkoutId: 'cs_one_time'},
    },
    database,
  );

  await applyPaymentEvent(row, database);
  await applyPaymentEvent(row, database);

  const orders = await listOrders('u1', database);
  assert.equal(orders.length, 1);
  assert.equal(orders[0].status, 'paid');
  assert.equal((await listEntitlements('u1', database)).length, 2);
});

test('a subscription checkout follows the billing period and renewals extend it', async () => {
  await orderFor(proYearly, 'cs_sub');
  await recordPaymentEvent(
    {
      provider: 'stripe',
      providerEventId: 'evt_sub_1',
      occurredAt: paidAt,
      event: {
        type: 'checkout.completed',
        checkoutId: 'cs_sub',
        customerId: 'cus_1',
        subscription: {
          id: 'sub_1',
          status: 'active',
          currentPeriodEnd: '2027-01-01T00:00:00.000Z',
          cancelAtPeriodEnd: false,
        },
      },
    },
    database,
  );
  await processPaymentEventBatch({database});

  const subscriptionRow = await findSubscriptionByProviderId('stripe', 'sub_1', database);
  assert.ok(subscriptionRow);
  const granted = (await listEntitlements('u1', database))[0];
  assert.equal(granted.source, 'subscription');
  assert.equal(granted.sourceId, subscriptionRow.id);
  assert.equal(granted.expiresAt?.toISOString(), '2027-01-01T00:00:00.000Z');

  const renewal = new Date('2026-12-20T00:00:00Z');
  await recordPaymentEvent(
    {
      provider: 'stripe',
      providerEventId: 'evt_sub_2',
      occurredAt: renewal,
      event: {
        type: 'subscription.updated',
        subscription: {
          id: 'sub_1',
          status: 'active',
          currentPeriodEnd: '2028-01-01T00:00:00.000Z',
          cancelAtPeriodEnd: true,
        },
      },
    },
    database,
  );
  await processPaymentEventBatch({database});

  assert.equal(
    (await listEntitlements('u1', database))[0].expiresAt?.toISOString(),
    '2028-01-01T00:00:00.000Z',
  );
  assert.equal(
    (await findSubscriptionByProviderId('stripe', 'sub_1', database))?.cancelAtPeriodEnd,
    true,
  );

  const stale = new Date('2026-06-01T00:00:00Z');
  await recordPaymentEvent(
    {
      provider: 'stripe',
      providerEventId: 'evt_sub_3',
      occurredAt: stale,
      event: {
        type: 'subscription.updated',
        subscription: {
          id: 'sub_1',
          status: 'past_due',
          currentPeriodEnd: '2026-07-01T00:00:00.000Z',
          cancelAtPeriodEnd: false,
        },
      },
    },
    database,
  );
  await processPaymentEventBatch({database});

  const afterStale = await findSubscriptionByProviderId('stripe', 'sub_1', database);
  assert.equal(afterStale?.status, 'active');
  assert.equal(afterStale?.currentPeriodEnd.toISOString(), '2028-01-01T00:00:00.000Z');
});

test('a canceled subscription ends access right away', async () => {
  await orderFor(proYearly, 'cs_sub');
  await recordPaymentEvent(
    {
      provider: 'stripe',
      providerEventId: 'evt_sub_1',
      occurredAt: paidAt,
      event: {
        type: 'checkout.completed',
        checkoutId: 'cs_sub',
        subscription: {
          id: 'sub_1',
          status: 'active',
          currentPeriodEnd: '2027-01-01T00:00:00.000Z',
          cancelAtPeriodEnd: false,
        },
      },
    },
    database,
  );
  await processPaymentEventBatch({database});

  const canceledAt = new Date('2026-03-01T00:00:00Z');
  await recordPaymentEvent(
    {
      provider: 'stripe',
      providerEventId: 'evt_sub_cancel',
      occurredAt: canceledAt,
      event: {type: 'subscription.canceled', subscriptionId: 'sub_1'},
    },
    database,
  );
  await processPaymentEventBatch({database});

  assert.equal(
    await hasEntitlement('u1', entitlementKeys.workspaceAccess, {
      database,
      now: canceledAt,
    }),
    false,
  );
  assert.equal(
    (await findSubscriptionByProviderId('stripe', 'sub_1', database))?.status,
    'canceled',
  );
});

test('a refund revokes the entitlements of the order', async () => {
  await orderFor(lifetime, 'cs_one_time');
  await recordPaymentEvent(
    {
      provider: 'stripe',
      providerEventId: 'evt_1',
      occurredAt: paidAt,
      event: {type: 'checkout.completed', checkoutId: 'cs_one_time'},
    },
    database,
  );
  await processPaymentEventBatch({database});

  const refundedAt = new Date('2026-02-01T00:00:00Z');
  await recordPaymentEvent(
    {
      provider: 'stripe',
      providerEventId: 'evt_refund',
      occurredAt: refundedAt,
      event: {type: 'order.refunded', checkoutId: 'cs_one_time'},
    },
    database,
  );
  await processPaymentEventBatch({database});

  assert.equal(
    (await findOrderByCheckoutId('stripe', 'cs_one_time', database))?.status,
    'refunded',
  );
  assert.equal(
    await hasEntitlement('u1', entitlementKeys.softwareLicense, {
      database,
      now: refundedAt,
    }),
    false,
  );
});

test('an event for an unknown checkout is retried and then marked failed', async () => {
  const {row} = await recordPaymentEvent(
    {
      provider: 'stripe',
      providerEventId: 'evt_orphan',
      occurredAt: paidAt,
      event: {type: 'checkout.completed', checkoutId: 'cs_unknown'},
    },
    database,
  );

  let now = new Date();
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const result = await processPaymentEventBatch({database, now});
    assert.deepEqual(result, {claimed: 1, applied: 0, failed: 1});

    const [stored] = await database
      .select()
      .from(paymentEvent)
      .where(eq(paymentEvent.id, row.id));
    assert.equal(stored.attempts, attempt);
    assert.equal(stored.status, attempt === maxAttempts ? 'failed' : 'pending');
    assert.match(stored.lastError ?? '', /Unknown checkout cs_unknown/);

    now = new Date(now.getTime() + backoffMs(attempt) + 1000);
  }

  assert.deepEqual(await processPaymentEventBatch({database, now}), {
    claimed: 0,
    applied: 0,
    failed: 0,
  });
});
