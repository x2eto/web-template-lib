import type {Offer, PaymentProvider} from '../config/offers';
import type {NormalizedPaymentEvent} from '../commerce/types';

export interface CreateCheckoutInput {
  orderId: string;
  offer: Offer;
  priceId: string;
  customerEmail: string;
  successUrl: string;
  cancelUrl: string;
}

export interface ParsedWebhook {
  eventId: string;
  occurredAt: Date;
  event: NormalizedPaymentEvent | null;
}

export interface PaymentAdapter {
  provider: PaymentProvider;
  createCheckout(input: CreateCheckoutInput): Promise<{checkoutId: string; url: string}>;
  createPortalSession(input: {
    customerId: string;
    returnUrl: string;
  }): Promise<{url: string}>;
  parseWebhook(input: {rawBody: string; headers: Headers}): Promise<ParsedWebhook>;
}
