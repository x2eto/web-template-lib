import assert from 'node:assert/strict';
import {test} from 'node:test';
import {
  entitlementKeys,
  getOffer,
  getProviderPrice,
  offers,
} from '../../src/config/offers';

test('offer ids are unique', () => {
  const ids = offers.map((offer) => offer.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('every offer maps a price id for both providers', () => {
  for (const offer of offers) {
    assert.ok(offer.providerPrices.stripe.startsWith('STRIPE_PRICE_'));
    assert.ok(offer.providerPrices.paddle.startsWith('PADDLE_PRICE_'));
  }
});

test('subscriptions grant billing-period access, one-time offers do not', () => {
  for (const offer of offers) {
    const grants = offer.grants;
    if (offer.kind === 'subscription') {
      assert.deepEqual(grants, [
        {key: entitlementKeys.workspaceAccess, expires: 'billing_period'},
      ]);
    } else {
      assert.ok(
        grants.every((grant) => grant.expires !== 'billing_period'),
        `${offer.id} must not depend on a billing period`,
      );
    }
  }
});

test('the buyout pairs a perpetual license with a bounded update window', () => {
  const lifetime = getOffer('lifetime');
  assert.ok(lifetime);
  assert.deepEqual(lifetime.grants, [
    {key: entitlementKeys.softwareLicense, expires: 'never'},
    {key: entitlementKeys.softwareUpdates, expires: 'after', days: 365},
  ]);
});

test('provider price ids come from the environment', () => {
  const offer = getOffer('pro-yearly');
  assert.ok(offer);
  assert.equal(
    getProviderPrice(offer, 'stripe', {STRIPE_PRICE_PRO_YEARLY: 'price_123'}),
    'price_123',
  );
  assert.equal(getProviderPrice(offer, 'stripe', {}), '');
});

test('an unknown offer id resolves to nothing', () => {
  assert.equal(getOffer('does-not-exist'), undefined);
});
