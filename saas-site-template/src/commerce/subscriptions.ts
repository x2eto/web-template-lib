import {and, eq} from 'drizzle-orm';
import type {PaymentProvider} from '../config/offers';
import {getDatabase, type Database} from '../db/client';
import {subscription, type SubscriptionRow} from '../db/schema';
import type {SubscriptionState} from './types';

export interface UpsertSubscriptionInput {
  userId: string;
  offerId: string;
  provider: PaymentProvider;
  state: SubscriptionState;
  occurredAt: Date;
}

export async function upsertSubscription(
  input: UpsertSubscriptionInput,
  database: Database = getDatabase(),
): Promise<SubscriptionRow> {
  const values = {
    status: input.state.status,
    currentPeriodEnd: new Date(input.state.currentPeriodEnd),
    cancelAtPeriodEnd: input.state.cancelAtPeriodEnd,
    lastEventAt: input.occurredAt,
  };

  const [row] = await database
    .insert(subscription)
    .values({
      userId: input.userId,
      offerId: input.offerId,
      provider: input.provider,
      providerSubscriptionId: input.state.id,
      ...values,
    })
    .onConflictDoUpdate({
      target: subscription.providerSubscriptionId,
      set: {...values, updatedAt: new Date()},
    })
    .returning();

  return row;
}

export async function findSubscriptionByProviderId(
  provider: PaymentProvider,
  providerSubscriptionId: string,
  database: Database = getDatabase(),
): Promise<SubscriptionRow | undefined> {
  const [row] = await database
    .select()
    .from(subscription)
    .where(
      and(
        eq(subscription.provider, provider),
        eq(subscription.providerSubscriptionId, providerSubscriptionId),
      ),
    );

  return row;
}

export async function markSubscriptionCanceled(
  subscriptionId: string,
  occurredAt: Date,
  database: Database = getDatabase(),
) {
  await database
    .update(subscription)
    .set({status: 'canceled', lastEventAt: occurredAt, updatedAt: new Date()})
    .where(eq(subscription.id, subscriptionId));
}

export function listSubscriptions(
  userId: string,
  database: Database = getDatabase(),
): Promise<SubscriptionRow[]> {
  return database
    .select()
    .from(subscription)
    .where(eq(subscription.userId, userId))
    .orderBy(subscription.createdAt);
}
