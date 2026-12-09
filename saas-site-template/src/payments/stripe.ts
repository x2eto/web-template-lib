import Stripe from 'stripe';
import type {NormalizedPaymentEvent, SubscriptionState} from '../commerce/types';
import type {PaymentAdapter} from './adapter';

export interface StripeAdapterDeps {
  client: Stripe;
  webhookSecret: string;
}

function mapStatus(status: string): SubscriptionState['status'] {
  if (status === 'active' || status === 'trialing') return 'active';
  if (status === 'canceled') return 'canceled';
  return 'past_due';
}

function subscriptionState(subscription: Stripe.Subscription): SubscriptionState {
  const periodEnd = subscription.items.data.reduce(
    (latest, item) => Math.max(latest, item.current_period_end),
    0,
  );
  if (!periodEnd) {
    throw new Error(`Subscription ${subscription.id} has no billing period`);
  }

  return {
    id: subscription.id,
    status: mapStatus(subscription.status),
    currentPeriodEnd: new Date(periodEnd * 1000).toISOString(),
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
  };
}

function idOf(value: string | {id: string} | null | undefined) {
  if (!value) return undefined;
  return typeof value === 'string' ? value : value.id;
}

export function createStripeAdapter({
  client,
  webhookSecret,
}: StripeAdapterDeps): PaymentAdapter {
  return {
    provider: 'stripe',

    async createCheckout({
      orderId,
      offer,
      priceId,
      customerEmail,
      successUrl,
      cancelUrl,
    }) {
      const session = await client.checkout.sessions.create({
        mode: offer.kind === 'subscription' ? 'subscription' : 'payment',
        line_items: [{price: priceId, quantity: 1}],
        client_reference_id: orderId,
        metadata: {orderId},
        customer_email: customerEmail,
        success_url: successUrl,
        cancel_url: cancelUrl,
      });

      if (!session.url) {
        throw new Error('Stripe returned a checkout session without a url');
      }

      return {checkoutId: session.id, url: session.url};
    },

    async createPortalSession({customerId, returnUrl}) {
      const session = await client.billingPortal.sessions.create({
        customer: customerId,
        return_url: returnUrl,
      });

      return {url: session.url};
    },

    async parseWebhook({rawBody, headers}) {
      const signature = headers.get('stripe-signature');
      if (!signature) throw new Error('Missing stripe-signature header');

      const event = client.webhooks.constructEvent(
        rawBody,
        signature,
        webhookSecret,
      );
      const occurredAt = new Date(event.created * 1000);
      let normalized: NormalizedPaymentEvent | null = null;

      switch (event.type) {
        case 'checkout.session.completed': {
          const session = event.data.object;
          const subscriptionId = idOf(session.subscription);
          const subscription = subscriptionId
            ? subscriptionState(await client.subscriptions.retrieve(subscriptionId))
            : undefined;
          const customerId = idOf(session.customer);
          const paymentId = idOf(session.payment_intent);

          normalized = {
            type: 'checkout.completed',
            checkoutId: session.id,
            ...(customerId ? {customerId} : {}),
            ...(paymentId ? {paymentId} : {}),
            ...(subscription ? {subscription} : {}),
          };
          break;
        }

        case 'customer.subscription.updated':
          normalized = {
            type: 'subscription.updated',
            subscription: subscriptionState(event.data.object),
          };
          break;

        case 'customer.subscription.deleted':
          normalized = {
            type: 'subscription.canceled',
            subscriptionId: event.data.object.id,
          };
          break;

        case 'charge.refunded': {
          const paymentId = idOf(event.data.object.payment_intent);
          if (paymentId) normalized = {type: 'order.refunded', paymentId};
          break;
        }
      }

      return {eventId: event.id, occurredAt, event: normalized};
    },
  };
}
