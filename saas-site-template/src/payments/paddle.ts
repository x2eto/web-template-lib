import type {
  AdjustmentNotification,
  Paddle,
  Subscription,
  SubscriptionNotification,
} from '@paddle/paddle-node-sdk';
import type {NormalizedPaymentEvent, SubscriptionState} from '../commerce/types';
import type {PaymentAdapter} from './adapter';

export interface PaddleAdapterDeps {
  client: Paddle;
  webhookSecret: string;
}

function mapStatus(status: string): SubscriptionState['status'] {
  if (status === 'active' || status === 'trialing') return 'active';
  if (status === 'canceled') return 'canceled';
  return 'past_due';
}

function buildState(
  id: string,
  status: string,
  periodEnd: string | undefined,
  cancelAtPeriodEnd: boolean,
): SubscriptionState {
  if (!periodEnd) throw new Error(`Subscription ${id} has no billing period`);

  return {
    id,
    status: mapStatus(status),
    currentPeriodEnd: new Date(periodEnd).toISOString(),
    cancelAtPeriodEnd,
  };
}

function fromNotification(
  subscription: SubscriptionNotification,
): SubscriptionState {
  return buildState(
    subscription.id,
    subscription.status,
    subscription.currentBillingPeriod?.endsAt,
    subscription.scheduledChange?.action === 'cancel',
  );
}

function fromEntity(subscription: Subscription): SubscriptionState {
  return buildState(
    subscription.id,
    subscription.status,
    subscription.currentBillingPeriod?.endsAt,
    subscription.scheduledChange?.action === 'cancel',
  );
}

function refundedOrder(adjustment: AdjustmentNotification): NormalizedPaymentEvent {
  return {
    type: 'order.refunded',
    checkoutId: adjustment.transactionId,
    ...(adjustment.subscriptionId
      ? {subscriptionId: adjustment.subscriptionId}
      : {}),
  };
}

export function createPaddleAdapter({
  client,
  webhookSecret,
}: PaddleAdapterDeps): PaymentAdapter {
  return {
    provider: 'paddle',

    async createCheckout({orderId, priceId}) {
      const transaction = await client.transactions.create({
        items: [{priceId, quantity: 1}],
        customData: {orderId},
      });

      const url = transaction.checkout?.url;
      if (!url) {
        throw new Error('Paddle returned a transaction without a checkout url');
      }

      return {checkoutId: transaction.id, url};
    },

    async createPortalSession({customerId}) {
      const session = await client.customerPortalSessions.create(customerId);
      return {url: session.urls.general.overview};
    },

    async parseWebhook({rawBody, headers}) {
      const signature = headers.get('paddle-signature');
      if (!signature) throw new Error('Missing paddle-signature header');

      const event = await client.webhooks.unmarshal(
        rawBody,
        webhookSecret,
        signature,
      );
      const occurredAt = new Date(event.occurredAt);
      let normalized: NormalizedPaymentEvent | null = null;

      switch (event.eventType) {
        case 'transaction.completed': {
          const transaction = event.data;
          const subscription = transaction.subscriptionId
            ? fromEntity(await client.subscriptions.get(transaction.subscriptionId))
            : undefined;

          normalized = {
            type: 'checkout.completed',
            checkoutId: transaction.id,
            ...(transaction.customerId ? {customerId: transaction.customerId} : {}),
            ...(subscription ? {subscription} : {}),
          };
          break;
        }

        case 'subscription.updated':
          normalized = {
            type: 'subscription.updated',
            subscription: fromNotification(event.data),
          };
          break;

        case 'subscription.canceled':
          normalized = {
            type: 'subscription.canceled',
            subscriptionId: event.data.id,
          };
          break;

        case 'adjustment.created':
          if (event.data.action === 'refund') {
            normalized = refundedOrder(event.data);
          }
          break;
      }

      return {eventId: event.eventId, occurredAt, event: normalized};
    },
  };
}
