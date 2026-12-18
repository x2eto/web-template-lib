import assert from 'node:assert/strict';
import {test} from 'node:test';
import {
  activeServices,
  analyticsCookiePattern,
  consentStorageKey,
  emptyChoices,
  isAllowed,
  parseConsent,
  serializeConsent,
} from './consent.ts';

test('missing or malformed stored consent is treated as no choice', () => {
  assert.equal(parseConsent(null), null);
  assert.equal(parseConsent(''), null);
  assert.equal(parseConsent('not json'), null);
  assert.equal(parseConsent('{"analytics":true}'), null);
  assert.equal(parseConsent('{"analytics":"yes","advertising":false}'), null);
  assert.equal(parseConsent('[true,false]'), null);
});

test('stored consent round-trips both optional services', () => {
  const choices = { analytics: true, advertising: false };
  const stored = serializeConsent(choices);
  assert.deepEqual(JSON.parse(stored), choices);
  assert.deepEqual(parseConsent(stored), choices);
  assert.equal(consentStorageKey, 'consent-v1');
  assert.deepEqual(emptyChoices(), { analytics: false, advertising: false });
});

test('only configured services are offered to the visitor', () => {
  assert.deepEqual(activeServices({}), []);
  assert.deepEqual(activeServices({ analyticsId: 'G-1', adsEnabled: true, adsenseId: '' }), ['analytics']);
  assert.deepEqual(
    activeServices({ analyticsId: 'G-1', adsEnabled: true, adsenseId: 'ca-pub-1' }),
    ['analytics', 'advertising'],
  );
  assert.deepEqual(activeServices({ analyticsId: '', adsEnabled: false, adsenseId: 'ca-pub-1' }), []);
});

test('a service runs only after an explicit choice allows it', () => {
  assert.equal(isAllowed(null, 'analytics'), false);
  assert.equal(isAllowed({ analytics: false, advertising: true }, 'analytics'), false);
  assert.equal(isAllowed({ analytics: true, advertising: false }, 'analytics'), true);
});

test('the analytics cookie cleanup only matches Google Analytics cookies', () => {
  assert.ok(analyticsCookiePattern.test('_ga'));
  assert.ok(analyticsCookiePattern.test('_ga_ABC123'));
  assert.ok(!analyticsCookiePattern.test('theme'));
  assert.ok(!analyticsCookiePattern.test('__stripe_mid'));
});
