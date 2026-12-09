import assert from 'node:assert/strict';
import {test} from 'node:test';
import {
  getCapabilityStatus,
  isPreviewEmailAllowed,
  readRuntimeEnv,
} from '../../src/config/runtime';

test('an unconfigured deployment reports every optional capability as off', () => {
  const status = getCapabilityStatus({NODE_ENV: 'production'});
  assert.deepEqual(status.payment, {enabled: false, ready: false, missing: []});
  assert.deepEqual(status.email, {enabled: false, ready: false, missing: []});
  assert.deepEqual(status.google, {enabled: false, ready: false, missing: []});
  assert.equal(status.database.ready, true);
  assert.equal(status.storage.ready, true);
});

test('production requires an auth secret', () => {
  assert.deepEqual(getCapabilityStatus({NODE_ENV: 'production'}).auth, {
    enabled: true,
    ready: false,
    missing: ['BETTER_AUTH_SECRET'],
  });
  assert.equal(getCapabilityStatus({NODE_ENV: 'development'}).auth.ready, true);
});

test('an enabled payment provider without credentials stays not ready', () => {
  const status = getCapabilityStatus({
    NODE_ENV: 'production',
    PAYMENT_PROVIDER: 'stripe',
    STRIPE_SECRET_KEY: 'sk_test_123',
  });
  assert.equal(status.payment.enabled, true);
  assert.equal(status.payment.ready, false);
  assert.deepEqual(status.payment.missing, [
    'STRIPE_WEBHOOK_SECRET',
    'STRIPE_PRICE_PRO_MONTHLY',
    'STRIPE_PRICE_PRO_YEARLY',
    'STRIPE_PRICE_LIFETIME',
  ]);
});

test('a fully configured payment provider is ready', () => {
  const status = getCapabilityStatus({
    NODE_ENV: 'production',
    PAYMENT_PROVIDER: 'paddle',
    PADDLE_API_KEY: 'key',
    PADDLE_WEBHOOK_SECRET: 'secret',
    PADDLE_PRICE_PRO_MONTHLY: 'pri_monthly',
    PADDLE_PRICE_PRO_YEARLY: 'pri_yearly',
    PADDLE_PRICE_LIFETIME: 'pri_lifetime',
  });
  assert.deepEqual(status.payment, {enabled: true, ready: true, missing: []});
});

test('blank environment values count as missing', () => {
  const status = getCapabilityStatus({
    NODE_ENV: 'production',
    EMAIL_PROVIDER: 'resend',
    RESEND_API_KEY: '',
    EMAIL_FROM: 'hello@example.com',
  });
  assert.deepEqual(status.email.missing, ['RESEND_API_KEY']);
});

test('postgres without a connection string is not ready', () => {
  const status = getCapabilityStatus({DATABASE_DRIVER: 'postgres'});
  assert.deepEqual(status.database.missing, ['DATABASE_URL']);
});

test('s3 storage reports each missing setting', () => {
  const status = getCapabilityStatus({
    STORAGE_DRIVER: 's3',
    S3_BUCKET: 'assets',
  });
  assert.equal(status.storage.ready, false);
  assert.deepEqual(status.storage.missing, [
    'S3_ENDPOINT',
    'S3_REGION',
    'S3_ACCESS_KEY_ID',
    'S3_SECRET_ACCESS_KEY',
  ]);
});

test('a half-configured OAuth provider is enabled but not ready', () => {
  const status = getCapabilityStatus({GITHUB_CLIENT_ID: 'id'});
  assert.equal(status.github.enabled, true);
  assert.deepEqual(status.github.missing, ['GITHUB_CLIENT_SECRET']);
});

test('preview email is rejected in production', () => {
  assert.equal(
    isPreviewEmailAllowed(readRuntimeEnv({NODE_ENV: 'production'})),
    false,
  );
  assert.equal(
    isPreviewEmailAllowed(readRuntimeEnv({NODE_ENV: 'development'})),
    true,
  );
});
