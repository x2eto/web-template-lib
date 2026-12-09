export const entitlementKeys = {
  workspaceAccess: 'workspace.access',
  softwareLicense: 'software.license',
  softwareUpdates: 'software.updates',
} as const;

export type EntitlementKey =
  (typeof entitlementKeys)[keyof typeof entitlementKeys];

export type BillingInterval = 'month' | 'year' | 'once';
export type PaymentProvider = 'stripe' | 'paddle';

export type EntitlementGrant =
  | {key: EntitlementKey; expires: 'billing_period'}
  | {key: EntitlementKey; expires: 'never'}
  | {key: EntitlementKey; expires: 'after'; days: number};

export interface Offer {
  id: string;
  productId: string;
  kind: 'subscription' | 'one_time';
  interval: BillingInterval;
  displayPrice: {amount: number; currency: 'USD'};
  providerPrices: Record<PaymentProvider, string>;
  grants: EntitlementGrant[];
  featured?: boolean;
}

export const offers: readonly Offer[] = [
  {
    id: 'pro-monthly',
    productId: 'pro',
    kind: 'subscription',
    interval: 'month',
    displayPrice: {amount: 12, currency: 'USD'},
    providerPrices: {
      stripe: 'STRIPE_PRICE_PRO_MONTHLY',
      paddle: 'PADDLE_PRICE_PRO_MONTHLY',
    },
    grants: [{key: entitlementKeys.workspaceAccess, expires: 'billing_period'}],
  },
  {
    id: 'pro-yearly',
    productId: 'pro',
    kind: 'subscription',
    interval: 'year',
    displayPrice: {amount: 120, currency: 'USD'},
    providerPrices: {
      stripe: 'STRIPE_PRICE_PRO_YEARLY',
      paddle: 'PADDLE_PRICE_PRO_YEARLY',
    },
    grants: [{key: entitlementKeys.workspaceAccess, expires: 'billing_period'}],
    featured: true,
  },
  {
    id: 'lifetime',
    productId: 'desktop',
    kind: 'one_time',
    interval: 'once',
    displayPrice: {amount: 249, currency: 'USD'},
    providerPrices: {
      stripe: 'STRIPE_PRICE_LIFETIME',
      paddle: 'PADDLE_PRICE_LIFETIME',
    },
    grants: [
      {key: entitlementKeys.softwareLicense, expires: 'never'},
      {key: entitlementKeys.softwareUpdates, expires: 'after', days: 365},
    ],
  },
];

export function getOffer(id: string) {
  return offers.find((offer) => offer.id === id);
}

export function getProviderPrice(
  offer: Offer,
  provider: PaymentProvider,
  env: Record<string, string | undefined>,
) {
  return env[offer.providerPrices[provider]] || '';
}
