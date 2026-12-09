import {Environment, Paddle} from '@paddle/paddle-node-sdk';
import Stripe from 'stripe';
import {getCapabilityStatus, readRuntimeEnv} from '../config/runtime';
import type {PaymentProvider} from '../config/offers';
import type {PaymentAdapter} from './adapter';
import {createPaddleAdapter} from './paddle';
import {createStripeAdapter} from './stripe';

const globalForPayments = globalThis as typeof globalThis & {
  __morrowPaymentAdapter?: PaymentAdapter;
};

export function getPaymentAdapter(): PaymentAdapter {
  if (!globalForPayments.__morrowPaymentAdapter) {
    const env = readRuntimeEnv();
    const {payment} = getCapabilityStatus();
    if (env.PAYMENT_PROVIDER === 'none') {
      throw new Error('PAYMENT_PROVIDER is set to none');
    }
    if (!payment.ready) {
      throw new Error(`Payments are not ready, missing ${payment.missing.join(', ')}`);
    }

    globalForPayments.__morrowPaymentAdapter =
      env.PAYMENT_PROVIDER === 'stripe'
        ? createStripeAdapter({
            client: new Stripe(env.STRIPE_SECRET_KEY!),
            webhookSecret: env.STRIPE_WEBHOOK_SECRET!,
          })
        : createPaddleAdapter({
            client: new Paddle(env.PADDLE_API_KEY!, {
              environment:
                env.PADDLE_ENVIRONMENT === 'production'
                  ? Environment.production
                  : Environment.sandbox,
            }),
            webhookSecret: env.PADDLE_WEBHOOK_SECRET!,
          });
  }

  return globalForPayments.__morrowPaymentAdapter;
}

export function configuredProvider(): PaymentProvider | 'none' {
  return readRuntimeEnv().PAYMENT_PROVIDER;
}
