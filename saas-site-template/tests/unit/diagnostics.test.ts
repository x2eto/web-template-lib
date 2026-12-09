import assert from 'node:assert/strict';
import {test} from 'node:test';
import {diagnose} from '../../src/config/diagnostics';

const production = {
  NODE_ENV: 'production',
  NEXT_PUBLIC_SITE_URL: 'https://example.com',
  DATABASE_DRIVER: 'postgres',
  DATABASE_URL: 'postgres://user:pass@db.example.com:5432/app',
  BETTER_AUTH_SECRET: 'a-secret-long-enough-for-production',
  BETTER_AUTH_URL: 'https://example.com',
  EMAIL_PROVIDER: 'resend',
  RESEND_API_KEY: 're_live_key',
  EMAIL_FROM: 'Morrow <hello@example.com>',
  PAYMENT_PROVIDER: 'stripe',
  STRIPE_SECRET_KEY: 'sk_live_key',
  STRIPE_WEBHOOK_SECRET: 'whsec_live',
  STRIPE_PRICE_PRO_MONTHLY: 'price_monthly',
  STRIPE_PRICE_PRO_YEARLY: 'price_yearly',
  STRIPE_PRICE_LIFETIME: 'price_lifetime',
  STORAGE_DRIVER: 's3',
  S3_ENDPOINT: 'https://s3.example.com',
  S3_REGION: 'auto',
  S3_BUCKET: 'morrow',
  S3_ACCESS_KEY_ID: 'key',
  S3_SECRET_ACCESS_KEY: 'secret',
};

test('a fully configured production deployment has no problems', () => {
  assert.deepEqual(diagnose(production).problems, []);
});

test('an unconfigured development deployment has no problems', () => {
  assert.deepEqual(diagnose({}).problems, []);
});

test('an enabled capability without its keys is an error', () => {
  const {problems} = diagnose({
    PAYMENT_PROVIDER: 'stripe',
    STRIPE_SECRET_KEY: 'sk_test_key',
  });

  assert.deepEqual(problems, [
    {
      level: 'error',
      message:
        'payment is enabled but incomplete, missing STRIPE_WEBHOOK_SECRET, STRIPE_PRICE_PRO_MONTHLY, STRIPE_PRICE_PRO_YEARLY, STRIPE_PRICE_LIFETIME',
    },
  ]);
});

test('production refuses preview email and provider test credentials', () => {
  const {problems} = diagnose({
    ...production,
    EMAIL_PROVIDER: 'preview',
    STRIPE_SECRET_KEY: 'sk_test_key',
  });

  assert.deepEqual(
    problems.map((problem) => problem.level),
    ['error', 'error'],
  );
  assert.ok(
    problems.some((problem) => problem.message.includes('EMAIL_PROVIDER=preview')),
  );
  assert.ok(problems.some((problem) => problem.message.includes('test key')));
});

test('production warns about single-process database and local storage', () => {
  const {problems} = diagnose({
    ...production,
    DATABASE_DRIVER: 'pglite',
    STORAGE_DRIVER: 'local',
  });

  assert.deepEqual(
    problems.map((problem) => problem.level),
    ['warning', 'warning'],
  );
});

test('a paddle deployment in sandbox is refused in production', () => {
  const {problems} = diagnose({
    ...production,
    PAYMENT_PROVIDER: 'paddle',
    PADDLE_API_KEY: 'pdl_live_key',
    PADDLE_WEBHOOK_SECRET: 'pdl_secret',
    PADDLE_PRICE_PRO_MONTHLY: 'pri_monthly',
    PADDLE_PRICE_PRO_YEARLY: 'pri_yearly',
    PADDLE_PRICE_LIFETIME: 'pri_lifetime',
    PADDLE_ENVIRONMENT: 'sandbox',
  });

  assert.deepEqual(problems, [
    {
      level: 'error',
      message: 'PADDLE_ENVIRONMENT=sandbox in production',
    },
  ]);
});
