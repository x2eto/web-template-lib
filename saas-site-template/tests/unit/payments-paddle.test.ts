import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {test} from 'node:test';
import {Paddle} from '@paddle/paddle-node-sdk';
import {createPaddleAdapter} from '../../src/payments/paddle';

const webhookSecret = 'pdl_test_secret';

interface Recorded {
  transaction?: Record<string, unknown>;
  portalCustomerId?: string;
}

function fakeClient(recorded: Recorded, subscription?: unknown) {
  return {
    transactions: {
      async create(body: Record<string, unknown>) {
        recorded.transaction = body;
        return {
          id: 'txn_1',
          checkout: {url: 'https://buy.paddle.com/checkout/txn_1'},
        };
      },
    },
    customerPortalSessions: {
      async create(customerId: string) {
        recorded.portalCustomerId = customerId;
        return {urls: {general: {overview: 'https://customer.paddle.com/portal_1'}}};
      },
    },
    subscriptions: {
      async get(id: string) {
        assert.equal(id, 'sub_1');
        return subscription;
      },
    },
    webhooks: new Paddle('pdl_sdbx_test').webhooks,
  } as unknown as Paddle;
}

function signedRequest(event: Record<string, unknown>, secret = webhookSecret) {
  const rawBody = JSON.stringify(event);
  const ts = Math.floor(Date.now() / 1000);
  const h1 = createHmac('sha256', secret).update(`${ts}:${rawBody}`).digest('hex');
  return {
    rawBody,
    headers: new Headers({'paddle-signature': `ts=${ts};h1=${h1}`}),
  };
}

function paddleEvent(eventType: string, data: unknown, id = 'evt_1') {
  return {
    event_id: id,
    event_type: eventType,
    occurred_at: '2026-01-01T00:00:00.000Z',
    data,
  };
}

function transactionNotification(overrides: Record<string, unknown> = {}) {
  return {
    id: 'txn_1',
    status: 'completed',
    customer_id: 'ctm_1',
    currency_code: 'USD',
    origin: 'web',
    collection_mode: 'automatic',
    items: [],
    payments: [],
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function subscriptionNotification(overrides: Record<string, unknown> = {}) {
  return {
    id: 'sub_1',
    status: 'active',
    customer_id: 'ctm_1',
    currency_code: 'USD',
    collection_mode: 'automatic',
    current_billing_period: {
      starts_at: '2026-01-01T00:00:00.000Z',
      ends_at: '2027-01-01T00:00:00.000Z',
    },
    billing_cycle: {interval: 'year', frequency: 1},
    scheduled_change: null,
    items: [],
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function adjustmentNotification(overrides: Record<string, unknown> = {}) {
  return {
    id: 'adj_1',
    action: 'refund',
    type: 'full',
    transaction_id: 'txn_1',
    customer_id: 'ctm_1',
    reason: 'customer_request',
    currency_code: 'USD',
    status: 'approved',
    items: [],
    totals: {
      subtotal: '0',
      tax: '0',
      total: '0',
      fee: '0',
      earnings: '0',
      currency_code: 'USD',
      retained_fee: '0',
    },
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

test('a checkout transaction carries the order id and returns the hosted url', async () => {
  const recorded: Recorded = {};
  const adapter = createPaddleAdapter({
    client: fakeClient(recorded),
    webhookSecret,
  });

  const checkout = await adapter.createCheckout({
    orderId: 'order-1',
    offer: {
      id: 'lifetime',
      productId: 'desktop',
      kind: 'one_time',
      interval: 'once',
      displayPrice: {amount: 249, currency: 'USD'},
      providerPrices: {stripe: 'STRIPE', paddle: 'PADDLE'},
      grants: [],
    },
    priceId: 'pri_lifetime',
    customerEmail: 'ada@example.com',
    successUrl: 'https://example.com/checkout/return?orderId=order-1',
    cancelUrl: 'https://example.com/pricing',
  });

  assert.deepEqual(checkout, {
    checkoutId: 'txn_1',
    url: 'https://buy.paddle.com/checkout/txn_1',
  });
  assert.deepEqual(recorded.transaction, {
    items: [{priceId: 'pri_lifetime', quantity: 1}],
    customData: {orderId: 'order-1'},
  });
});

test('the portal session uses the general overview url', async () => {
  const recorded: Recorded = {};
  const adapter = createPaddleAdapter({
    client: fakeClient(recorded),
    webhookSecret,
  });

  const portal = await adapter.createPortalSession({
    customerId: 'ctm_1',
    returnUrl: 'https://example.com/account',
  });

  assert.equal(portal.url, 'https://customer.paddle.com/portal_1');
  assert.equal(recorded.portalCustomerId, 'ctm_1');
});

test('a completed subscription transaction normalizes the billing period', async () => {
  const adapter = createPaddleAdapter({
    client: fakeClient(
      {},
      {
        id: 'sub_1',
        status: 'active',
        currentBillingPeriod: {
          startsAt: '2026-01-01T00:00:00.000Z',
          endsAt: '2027-01-01T00:00:00.000Z',
        },
        scheduledChange: null,
      },
    ),
    webhookSecret,
  });

  const parsed = await adapter.parseWebhook(
    signedRequest(
      paddleEvent(
        'transaction.completed',
        transactionNotification({subscription_id: 'sub_1'}),
      ),
    ),
  );

  assert.equal(parsed.eventId, 'evt_1');
  assert.equal(parsed.occurredAt.toISOString(), '2026-01-01T00:00:00.000Z');
  assert.deepEqual(parsed.event, {
    type: 'checkout.completed',
    checkoutId: 'txn_1',
    customerId: 'ctm_1',
    subscription: {
      id: 'sub_1',
      status: 'active',
      currentPeriodEnd: '2027-01-01T00:00:00.000Z',
      cancelAtPeriodEnd: false,
    },
  });
});

test('a completed one-time transaction has no subscription', async () => {
  const adapter = createPaddleAdapter({
    client: fakeClient({}),
    webhookSecret,
  });

  const parsed = await adapter.parseWebhook(
    signedRequest(
      paddleEvent(
        'transaction.completed',
        transactionNotification({id: 'txn_2', subscription_id: null}),
      ),
    ),
  );

  assert.deepEqual(parsed.event, {
    type: 'checkout.completed',
    checkoutId: 'txn_2',
    customerId: 'ctm_1',
  });
});

test('a subscription update maps status and a scheduled cancellation', async () => {
  const adapter = createPaddleAdapter({
    client: fakeClient({}),
    webhookSecret,
  });

  const parsed = await adapter.parseWebhook(
    signedRequest(
      paddleEvent(
        'subscription.updated',
        subscriptionNotification({
          status: 'paused',
          scheduled_change: {action: 'cancel', effective_at: '2027-01-01T00:00:00.000Z'},
        }),
      ),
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

test('a canceled subscription becomes a cancellation', async () => {
  const adapter = createPaddleAdapter({
    client: fakeClient({}),
    webhookSecret,
  });

  const parsed = await adapter.parseWebhook(
    signedRequest(
      paddleEvent('subscription.canceled', subscriptionNotification({status: 'canceled'})),
    ),
  );

  assert.deepEqual(parsed.event, {
    type: 'subscription.canceled',
    subscriptionId: 'sub_1',
  });
});

test('a refund adjustment points at the transaction', async () => {
  const adapter = createPaddleAdapter({
    client: fakeClient({}),
    webhookSecret,
  });

  const parsed = await adapter.parseWebhook(
    signedRequest(
      paddleEvent(
        'adjustment.created',
        adjustmentNotification({subscription_id: 'sub_1'}),
      ),
    ),
  );

  assert.deepEqual(parsed.event, {
    type: 'order.refunded',
    checkoutId: 'txn_1',
    subscriptionId: 'sub_1',
  });
});

test('a credit adjustment is not treated as a refund', async () => {
  const adapter = createPaddleAdapter({
    client: fakeClient({}),
    webhookSecret,
  });

  const parsed = await adapter.parseWebhook(
    signedRequest(
      paddleEvent(
        'adjustment.created',
        adjustmentNotification({id: 'adj_2', action: 'credit'}),
      ),
    ),
  );

  assert.equal(parsed.event, null);
});

test('an unrelated event is acknowledged without a normalized event', async () => {
  const adapter = createPaddleAdapter({
    client: fakeClient({}),
    webhookSecret,
  });

  const parsed = await adapter.parseWebhook(
    signedRequest(paddleEvent('customer.updated', {id: 'ctm_1'})),
  );

  assert.equal(parsed.event, null);
});

test('a payload signed with another secret is rejected', async () => {
  const adapter = createPaddleAdapter({
    client: fakeClient({}),
    webhookSecret,
  });

  await assert.rejects(() =>
    adapter.parseWebhook(
      signedRequest(
        paddleEvent('transaction.completed', {id: 'txn_1'}),
        'pdl_other',
      ),
    ),
  );
});

test('a request without a signature header is rejected', async () => {
  const adapter = createPaddleAdapter({
    client: fakeClient({}),
    webhookSecret,
  });

  await assert.rejects(() =>
    adapter.parseWebhook({rawBody: '{}', headers: new Headers()}),
  );
});
