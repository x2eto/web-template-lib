import assert from 'node:assert/strict';
import {test} from 'node:test';
import Stripe from 'stripe';
import {getOffer} from '../../src/config/offers';
import {createStripeAdapter} from '../../src/payments/stripe';

const webhookSecret = 'whsec_test_secret';
const lifetime = getOffer('lifetime')!;
const proYearly = getOffer('pro-yearly')!;

interface Recorded {
  checkout?: Record<string, unknown>;
  portal?: Record<string, unknown>;
}

function fakeClient(recorded: Recorded, subscription?: unknown) {
  return {
    checkout: {
      sessions: {
        async create(params: Record<string, unknown>) {
          recorded.checkout = params;
          return {id: 'cs_test_1', url: 'https://checkout.stripe.com/c/pay/cs_test_1'};
        },
      },
    },
    billingPortal: {
      sessions: {
        async create(params: Record<string, unknown>) {
          recorded.portal = params;
          return {url: 'https://billing.stripe.com/p/session_1'};
        },
      },
    },
    subscriptions: {
      async retrieve(id: string) {
        assert.equal(id, 'sub_1');
        return subscription;
      },
    },
    webhooks: Stripe.webhooks,
  } as unknown as Stripe;
}

function signedRequest(event: Record<string, unknown>) {
  const payload = JSON.stringify(event);
  const signature = Stripe.webhooks.generateTestHeaderString({
    payload,
    secret: webhookSecret,
  });
  return {rawBody: payload, headers: new Headers({'stripe-signature': signature})};
}

function stripeEvent(type: string, object: unknown, id = 'evt_1') {
  return {id, type, created: 1_767_225_600, data: {object}};
}

function stripeSubscription(overrides: Record<string, unknown> = {}) {
  return {
    id: 'sub_1',
    status: 'active',
    cancel_at_period_end: false,
    items: {data: [{current_period_end: 1_798_761_600}]},
    ...overrides,
  };
}

test('a one-time checkout uses payment mode and carries the order id', async () => {
  const recorded: Recorded = {};
  const adapter = createStripeAdapter({
    client: fakeClient(recorded),
    webhookSecret,
  });

  const checkout = await adapter.createCheckout({
    orderId: 'order-1',
    offer: lifetime,
    priceId: 'price_lifetime',
    customerEmail: 'ada@example.com',
    successUrl: 'https://example.com/checkout/return?orderId=order-1',
    cancelUrl: 'https://example.com/pricing',
  });

  assert.deepEqual(checkout, {
    checkoutId: 'cs_test_1',
    url: 'https://checkout.stripe.com/c/pay/cs_test_1',
  });
  assert.equal(recorded.checkout?.mode, 'payment');
  assert.equal(recorded.checkout?.client_reference_id, 'order-1');
  assert.deepEqual(recorded.checkout?.metadata, {orderId: 'order-1'});
  assert.deepEqual(recorded.checkout?.line_items, [
    {price: 'price_lifetime', quantity: 1},
  ]);
});

test('a subscription checkout uses subscription mode', async () => {
  const recorded: Recorded = {};
  const adapter = createStripeAdapter({
    client: fakeClient(recorded),
    webhookSecret,
  });

  await adapter.createCheckout({
    orderId: 'order-2',
    offer: proYearly,
    priceId: 'price_yearly',
    customerEmail: 'ada@example.com',
    successUrl: 'https://example.com/checkout/return?orderId=order-2',
    cancelUrl: 'https://example.com/pricing',
  });

  assert.equal(recorded.checkout?.mode, 'subscription');
});

test('the billing portal returns to the account page', async () => {
  const recorded: Recorded = {};
  const adapter = createStripeAdapter({
    client: fakeClient(recorded),
    webhookSecret,
  });

  const portal = await adapter.createPortalSession({
    customerId: 'cus_1',
    returnUrl: 'https://example.com/account',
  });

  assert.equal(portal.url, 'https://billing.stripe.com/p/session_1');
  assert.deepEqual(recorded.portal, {
    customer: 'cus_1',
    return_url: 'https://example.com/account',
  });
});

test('a completed subscription checkout normalizes the billing period', async () => {
  const adapter = createStripeAdapter({
    client: fakeClient({}, stripeSubscription()),
    webhookSecret,
  });

  const parsed = await adapter.parseWebhook(
    signedRequest(
      stripeEvent('checkout.session.completed', {
        id: 'cs_test_1',
        customer: 'cus_1',
        payment_intent: 'pi_1',
        subscription: 'sub_1',
      }),
    ),
  );

  assert.equal(parsed.eventId, 'evt_1');
  assert.equal(parsed.occurredAt.toISOString(), '2026-01-01T00:00:00.000Z');
  assert.deepEqual(parsed.event, {
    type: 'checkout.completed',
    checkoutId: 'cs_test_1',
    customerId: 'cus_1',
    paymentId: 'pi_1',
    subscription: {
      id: 'sub_1',
      status: 'active',
      currentPeriodEnd: '2027-01-01T00:00:00.000Z',
      cancelAtPeriodEnd: false,
    },
  });
});

test('a completed one-time checkout has no subscription', async () => {
  const adapter = createStripeAdapter({
    client: fakeClient({}),
    webhookSecret,
  });

  const parsed = await adapter.parseWebhook(
    signedRequest(
      stripeEvent('checkout.session.completed', {
        id: 'cs_test_2',
        customer: 'cus_1',
        payment_intent: 'pi_2',
        subscription: null,
      }),
    ),
  );

  assert.deepEqual(parsed.event, {
    type: 'checkout.completed',
    checkoutId: 'cs_test_2',
    customerId: 'cus_1',
    paymentId: 'pi_2',
  });
});

test('subscription updates map provider statuses and cancellation intent', async () => {
  const adapter = createStripeAdapter({
    client: fakeClient({}),
    webhookSecret,
  });

  const parsed = await adapter.parseWebhook(
    signedRequest(
      stripeEvent('customer.subscription.updated', {
        ...stripeSubscription({status: 'unpaid', cancel_at_period_end: true}),
      }),
    ),
  );

  assert.deepEqual(parsed.event, {
    type: 'subscription.updated',
    subscription: {
      id: 'sub_1',
      status: 'past_due',
      currentPeriodEnd: '2027-01-01T00:00:00.000Z',
      cancelAtPeriodEnd: true,
    },
  });
});

test('a deleted subscription becomes a cancellation', async () => {
  const adapter = createStripeAdapter({
    client: fakeClient({}),
    webhookSecret,
  });

  const parsed = await adapter.parseWebhook(
    signedRequest(
      stripeEvent('customer.subscription.deleted', stripeSubscription({status: 'canceled'})),
    ),
  );

  assert.deepEqual(parsed.event, {
    type: 'subscription.canceled',
    subscriptionId: 'sub_1',
  });
});

test('a refunded charge points at the payment', async () => {
  const adapter = createStripeAdapter({
    client: fakeClient({}),
    webhookSecret,
  });

  const parsed = await adapter.parseWebhook(
    signedRequest(
      stripeEvent('charge.refunded', {id: 'ch_1', payment_intent: 'pi_1'}),
    ),
  );

  assert.deepEqual(parsed.event, {type: 'order.refunded', paymentId: 'pi_1'});
});

test('an unrelated event is acknowledged without a normalized event', async () => {
  const adapter = createStripeAdapter({
    client: fakeClient({}),
    webhookSecret,
  });

  const parsed = await adapter.parseWebhook(
    signedRequest(stripeEvent('customer.updated', {id: 'cus_1'})),
  );

  assert.equal(parsed.event, null);
});

test('a payload signed with another secret is rejected', async () => {
  const adapter = createStripeAdapter({
    client: fakeClient({}),
    webhookSecret,
  });

  const payload = JSON.stringify(
    stripeEvent('checkout.session.completed', {id: 'cs_test_1'}),
  );
  const signature = Stripe.webhooks.generateTestHeaderString({
    payload,
    secret: 'whsec_other',
  });

  await assert.rejects(() =>
    adapter.parseWebhook({
      rawBody: payload,
      headers: new Headers({'stripe-signature': signature}),
    }),
  );
});

test('a request without a signature header is rejected', async () => {
  const adapter = createStripeAdapter({
    client: fakeClient({}),
    webhookSecret,
  });

  await assert.rejects(() =>
    adapter.parseWebhook({rawBody: '{}', headers: new Headers()}),
  );
});
