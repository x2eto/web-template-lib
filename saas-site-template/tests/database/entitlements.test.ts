import assert from 'node:assert/strict';
import {join} from 'node:path';
import {after, before, beforeEach, test} from 'node:test';
import {PGlite} from '@electric-sql/pglite';
import {sql} from 'drizzle-orm';
import {drizzle} from 'drizzle-orm/pglite';
import {migrate} from 'drizzle-orm/pglite/migrator';
import {entitlementKeys, getOffer} from '../../src/config/offers';
import {
  grantOfferEntitlements,
  hasEntitlement,
  listActiveEntitlementKeys,
  listEntitlements,
  revokeEntitlements,
  setSubscriptionExpiry,
} from '../../src/commerce/entitlements';
import type {Database} from '../../src/db/client';
import {schema, user} from '../../src/db/schema';

let client: PGlite;
let database: Database;

const lifetime = getOffer('lifetime')!;
const proYearly = getOffer('pro-yearly')!;
const day = 24 * 60 * 60 * 1000;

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
  await database.execute(sql`TRUNCATE entitlement, "user" CASCADE`);
  await database
    .insert(user)
    .values({id: 'u1', name: 'Ada', email: 'ada@example.com'});
});

test('a one-time purchase grants a perpetual licence and a timed update window', async () => {
  const grantedAt = new Date('2026-01-01T00:00:00Z');
  await grantOfferEntitlements(
    {
      userId: 'u1',
      offer: lifetime,
      source: 'order',
      sourceId: '00000000-0000-4000-8000-000000000001',
      grantedAt,
    },
    database,
  );

  const rows = await listEntitlements('u1', database);
  const licence = rows.find((row) => row.key === entitlementKeys.softwareLicense)!;
  const updates = rows.find((row) => row.key === entitlementKeys.softwareUpdates)!;

  assert.equal(licence.expiresAt, null);
  assert.equal(updates.expiresAt?.toISOString(), new Date(grantedAt.getTime() + 365 * day).toISOString());
  assert.equal(licence.source, 'order');
});

test('a subscription grant needs the period end and follows it', async () => {
  const periodEnd = new Date('2026-02-01T00:00:00Z');
  await grantOfferEntitlements(
    {
      userId: 'u1',
      offer: proYearly,
      source: 'subscription',
      sourceId: '00000000-0000-4000-8000-000000000002',
      grantedAt: new Date('2026-01-01T00:00:00Z'),
      billingPeriodEnd: periodEnd,
    },
    database,
  );

  assert.equal(
    await hasEntitlement('u1', entitlementKeys.workspaceAccess, {
      database,
      now: new Date('2026-01-15T00:00:00Z'),
    }),
    true,
  );
  assert.equal(
    await hasEntitlement('u1', entitlementKeys.workspaceAccess, {
      database,
      now: new Date('2026-02-01T00:00:01Z'),
    }),
    false,
  );

  const renewed = new Date('2027-02-01T00:00:00Z');
  await setSubscriptionExpiry(
    '00000000-0000-4000-8000-000000000002',
    renewed,
    database,
  );
  assert.equal(
    await hasEntitlement('u1', entitlementKeys.workspaceAccess, {
      database,
      now: new Date('2026-06-01T00:00:00Z'),
    }),
    true,
  );
});

test('a billing-period grant without a period end is rejected', async () => {
  await assert.rejects(() =>
    grantOfferEntitlements(
      {
        userId: 'u1',
        offer: proYearly,
        source: 'subscription',
        sourceId: '00000000-0000-4000-8000-000000000003',
        grantedAt: new Date('2026-01-01T00:00:00Z'),
      },
      database,
    ),
  );
});

test('granting the same source twice refreshes instead of duplicating', async () => {
  const sourceId = '00000000-0000-4000-8000-000000000004';
  const first = new Date('2026-01-01T00:00:00Z');
  const second = new Date('2026-01-08T00:00:00Z');

  await grantOfferEntitlements(
    {userId: 'u1', offer: lifetime, source: 'order', sourceId, grantedAt: first},
    database,
  );
  await grantOfferEntitlements(
    {userId: 'u1', offer: lifetime, source: 'order', sourceId, grantedAt: second},
    database,
  );

  const rows = await listEntitlements('u1', database);
  assert.equal(rows.length, 2);
  assert.equal(
    rows.find((row) => row.key === entitlementKeys.softwareUpdates)!.expiresAt?.toISOString(),
    new Date(second.getTime() + 365 * day).toISOString(),
  );
});

test('revoking a source ends access immediately', async () => {
  const sourceId = '00000000-0000-4000-8000-000000000005';
  await grantOfferEntitlements(
    {
      userId: 'u1',
      offer: lifetime,
      source: 'order',
      sourceId,
      grantedAt: new Date('2026-01-01T00:00:00Z'),
    },
    database,
  );

  await revokeEntitlements('order', sourceId, new Date('2026-03-01T00:00:00Z'), database);

  assert.equal(
    await hasEntitlement('u1', entitlementKeys.softwareLicense, {
      database,
      now: new Date('2026-03-02T00:00:00Z'),
    }),
    false,
  );
});

test('entitlements are scoped to their owner', async () => {
  await grantOfferEntitlements(
    {
      userId: 'u1',
      offer: lifetime,
      source: 'order',
      sourceId: '00000000-0000-4000-8000-000000000006',
      grantedAt: new Date('2026-01-01T00:00:00Z'),
    },
    database,
  );

  assert.equal(
    await hasEntitlement('u2', entitlementKeys.softwareLicense, {database}),
    false,
  );
});

test('the active key list drops expired and revoked grants and repeats nothing', async () => {
  await grantOfferEntitlements(
    {
      userId: 'u1',
      offer: lifetime,
      source: 'order',
      sourceId: '00000000-0000-4000-8000-000000000007',
      grantedAt: new Date('2026-01-01T00:00:00Z'),
    },
    database,
  );
  await grantOfferEntitlements(
    {
      userId: 'u1',
      offer: proYearly,
      source: 'subscription',
      sourceId: '00000000-0000-4000-8000-000000000008',
      grantedAt: new Date('2026-01-01T00:00:00Z'),
      billingPeriodEnd: new Date('2026-02-01T00:00:00Z'),
    },
    database,
  );

  assert.deepEqual(
    await listActiveEntitlementKeys('u1', {
      database,
      now: new Date('2026-01-15T00:00:00Z'),
    }),
    [
      entitlementKeys.softwareLicense,
      entitlementKeys.softwareUpdates,
      entitlementKeys.workspaceAccess,
    ],
  );

  assert.deepEqual(
    await listActiveEntitlementKeys('u1', {
      database,
      now: new Date('2027-01-01T00:00:00Z'),
    }),
    [entitlementKeys.softwareLicense],
  );

  await revokeEntitlements(
    'order',
    '00000000-0000-4000-8000-000000000007',
    new Date('2027-01-02T00:00:00Z'),
    database,
  );

  assert.deepEqual(
    await listActiveEntitlementKeys('u1', {
      database,
      now: new Date('2027-01-03T00:00:00Z'),
    }),
    [],
  );
});
