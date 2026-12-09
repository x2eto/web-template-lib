import {and, eq} from 'drizzle-orm';
import {getOffer, type PaymentProvider} from '../config/offers';
import {getDatabase, type Database} from '../db/client';
import {paymentEvent, type PaymentEventRow} from '../db/schema';
import {
  grantOfferEntitlements,
  revokeEntitlements,
  setSubscriptionExpiry,
} from './entitlements';
import {
  attachCheckout,
  findOrderByCheckoutId,
  findOrderByPaymentId,
  markOrderPaid,
  markOrderRefunded,
} from './orders';
import {
  findSubscriptionByProviderId,
  markSubscriptionCanceled,
  upsertSubscription,
} from './subscriptions';
import {isNormalizedPaymentEvent, type NormalizedPaymentEvent} from './types';

export interface RecordPaymentEventInput {
  provider: PaymentProvider;
  providerEventId: string;
  occurredAt: Date;
  event: NormalizedPaymentEvent;
}

export async function recordPaymentEvent(
  input: RecordPaymentEventInput,
  database: Database = getDatabase(),
): Promise<{row: PaymentEventRow; duplicate: boolean}> {
  const inserted = await database
    .insert(paymentEvent)
    .values({
      provider: input.provider,
      providerEventId: input.providerEventId,
      type: input.event.type,
      payload: input.event as unknown as Record<string, unknown>,
      occurredAt: input.occurredAt,
    })
    .onConflictDoNothing({
      target: [paymentEvent.provider, paymentEvent.providerEventId],
    })
    .returning();

  if (inserted[0]) return {row: inserted[0], duplicate: false};

  const [existing] = await database
    .select()
    .from(paymentEvent)
    .where(
      and(
        eq(paymentEvent.provider, input.provider),
        eq(paymentEvent.providerEventId, input.providerEventId),
      ),
    );

  return {row: existing, duplicate: true};
}

async function applyCheckoutCompleted(
  provider: PaymentProvider,
  event: Extract<NormalizedPaymentEvent, {type: 'checkout.completed'}>,
  occurredAt: Date,
  database: Database,
) {
  const order = await findOrderByCheckoutId(provider, event.checkoutId, database);
  if (!order) throw new Error(`Unknown checkout ${event.checkoutId}`);
  if (order.status !== 'pending') return;

  const offer = getOffer(order.offerId);
  if (!offer) throw new Error(`Unknown offer ${order.offerId}`);

  if (event.customerId || event.paymentId) {
    await attachCheckout(
      order.id,
      {
        providerCheckoutId: event.checkoutId,
        ...(event.customerId ? {providerCustomerId: event.customerId} : {}),
        ...(event.paymentId ? {providerPaymentId: event.paymentId} : {}),
      },
      database,
    );
  }

  const subscriptionRow = event.subscription
    ? await upsertSubscription(
        {
          userId: order.userId,
          offerId: order.offerId,
          provider,
          state: event.subscription,
          occurredAt,
        },
        database,
      )
    : undefined;

  await markOrderPaid(order.id, occurredAt, database);
  await grantOfferEntitlements(
    {
      userId: order.userId,
      offer,
      source: subscriptionRow ? 'subscription' : 'order',
      sourceId: subscriptionRow ? subscriptionRow.id : order.id,
      grantedAt: occurredAt,
      ...(subscriptionRow
        ? {billingPeriodEnd: subscriptionRow.currentPeriodEnd}
        : {}),
    },
    database,
  );
}

async function applySubscriptionUpdated(
  provider: PaymentProvider,
  event: Extract<NormalizedPaymentEvent, {type: 'subscription.updated'}>,
  occurredAt: Date,
  database: Database,
) {
  const existing = await findSubscriptionByProviderId(
    provider,
    event.subscription.id,
    database,
  );
  if (!existing) throw new Error(`Unknown subscription ${event.subscription.id}`);
  // Providers can deliver updates out of order, so an older event must not win.
  if (occurredAt < existing.lastEventAt) return;

  const updated = await upsertSubscription(
    {
      userId: existing.userId,
      offerId: existing.offerId,
      provider,
      state: event.subscription,
      occurredAt,
    },
    database,
  );

  await setSubscriptionExpiry(updated.id, updated.currentPeriodEnd, database);
}

async function applySubscriptionCanceled(
  provider: PaymentProvider,
  event: Extract<NormalizedPaymentEvent, {type: 'subscription.canceled'}>,
  occurredAt: Date,
  database: Database,
) {
  const existing = await findSubscriptionByProviderId(
    provider,
    event.subscriptionId,
    database,
  );
  if (!existing) throw new Error(`Unknown subscription ${event.subscriptionId}`);
  if (occurredAt < existing.lastEventAt) return;

  await markSubscriptionCanceled(existing.id, occurredAt, database);
  await revokeEntitlements('subscription', existing.id, occurredAt, database);
}

async function applyOrderRefunded(
  provider: PaymentProvider,
  event: Extract<NormalizedPaymentEvent, {type: 'order.refunded'}>,
  occurredAt: Date,
  database: Database,
) {
  const order = event.checkoutId
    ? await findOrderByCheckoutId(provider, event.checkoutId, database)
    : event.paymentId
      ? await findOrderByPaymentId(provider, event.paymentId, database)
      : undefined;
  if (!order) {
    throw new Error(
      `Unknown order for refund ${event.checkoutId ?? event.paymentId}`,
    );
  }
  if (order.status === 'refunded') return;

  await markOrderRefunded(order.id, occurredAt, database);
  await revokeEntitlements('order', order.id, occurredAt, database);

  if (!event.subscriptionId) return;
  const subscriptionRow = await findSubscriptionByProviderId(
    provider,
    event.subscriptionId,
    database,
  );
  if (!subscriptionRow) return;

  await markSubscriptionCanceled(subscriptionRow.id, occurredAt, database);
  await revokeEntitlements('subscription', subscriptionRow.id, occurredAt, database);
}

export async function applyPaymentEvent(
  row: Pick<PaymentEventRow, 'id' | 'provider' | 'payload' | 'occurredAt'>,
  database: Database = getDatabase(),
) {
  const event = row.payload;
  if (!isNormalizedPaymentEvent(event)) {
    throw new Error(`Malformed payment event ${row.id}`);
  }

  const provider = row.provider as PaymentProvider;
  const occurredAt = row.occurredAt;

  switch (event.type) {
    case 'checkout.completed':
      return applyCheckoutCompleted(provider, event, occurredAt, database);
    case 'subscription.updated':
      return applySubscriptionUpdated(provider, event, occurredAt, database);
    case 'subscription.canceled':
      return applySubscriptionCanceled(provider, event, occurredAt, database);
    case 'order.refunded':
      return applyOrderRefunded(provider, event, occurredAt, database);
  }
}
