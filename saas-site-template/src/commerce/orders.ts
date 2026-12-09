import {and, desc, eq, isNotNull} from 'drizzle-orm';
import type {Offer, PaymentProvider} from '../config/offers';
import {getDatabase, type Database} from '../db/client';
import {orders, type OrderRow} from '../db/schema';

export async function createPendingOrder(
  input: {userId: string; offer: Offer; provider: PaymentProvider},
  database: Database = getDatabase(),
): Promise<OrderRow> {
  const [row] = await database
    .insert(orders)
    .values({
      userId: input.userId,
      offerId: input.offer.id,
      provider: input.provider,
      amountCents: Math.round(input.offer.displayPrice.amount * 100),
      currency: input.offer.displayPrice.currency,
    })
    .returning();

  return row;
}

export async function attachCheckout(
  orderId: string,
  input: {
    providerCheckoutId: string;
    providerCustomerId?: string;
    providerPaymentId?: string;
  },
  database: Database = getDatabase(),
) {
  await database
    .update(orders)
    .set({
      providerCheckoutId: input.providerCheckoutId,
      ...(input.providerCustomerId
        ? {providerCustomerId: input.providerCustomerId}
        : {}),
      ...(input.providerPaymentId
        ? {providerPaymentId: input.providerPaymentId}
        : {}),
      updatedAt: new Date(),
    })
    .where(eq(orders.id, orderId));
}

export async function findOrderByPaymentId(
  provider: PaymentProvider,
  providerPaymentId: string,
  database: Database = getDatabase(),
): Promise<OrderRow | undefined> {
  const [row] = await database
    .select()
    .from(orders)
    .where(
      and(
        eq(orders.provider, provider),
        eq(orders.providerPaymentId, providerPaymentId),
      ),
    );

  return row;
}

export async function findCustomerId(
  userId: string,
  provider: PaymentProvider,
  database: Database = getDatabase(),
): Promise<string | undefined> {
  const [row] = await database
    .select({providerCustomerId: orders.providerCustomerId})
    .from(orders)
    .where(
      and(
        eq(orders.userId, userId),
        eq(orders.provider, provider),
        isNotNull(orders.providerCustomerId),
      ),
    )
    .orderBy(desc(orders.createdAt))
    .limit(1);

  return row?.providerCustomerId ?? undefined;
}

export async function markOrderFailed(
  orderId: string,
  database: Database = getDatabase(),
) {
  await database
    .update(orders)
    .set({status: 'failed', updatedAt: new Date()})
    .where(eq(orders.id, orderId));
}

export async function findOrderByCheckoutId(
  provider: PaymentProvider,
  providerCheckoutId: string,
  database: Database = getDatabase(),
): Promise<OrderRow | undefined> {
  const [row] = await database
    .select()
    .from(orders)
    .where(
      and(
        eq(orders.provider, provider),
        eq(orders.providerCheckoutId, providerCheckoutId),
      ),
    );

  return row;
}

export async function findOrder(
  orderId: string,
  database: Database = getDatabase(),
): Promise<OrderRow | undefined> {
  const [row] = await database.select().from(orders).where(eq(orders.id, orderId));
  return row;
}

export async function markOrderPaid(
  orderId: string,
  paidAt: Date,
  database: Database = getDatabase(),
) {
  await database
    .update(orders)
    .set({status: 'paid', paidAt, updatedAt: new Date()})
    .where(eq(orders.id, orderId));
}

export async function markOrderRefunded(
  orderId: string,
  refundedAt: Date,
  database: Database = getDatabase(),
) {
  await database
    .update(orders)
    .set({status: 'refunded', refundedAt, updatedAt: new Date()})
    .where(eq(orders.id, orderId));
}

export function listOrders(
  userId: string,
  database: Database = getDatabase(),
): Promise<OrderRow[]> {
  return database
    .select()
    .from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(orders.createdAt);
}
