export type SubscriptionStatus = 'active' | 'past_due' | 'canceled';

export interface SubscriptionState {
  id: string;
  status: SubscriptionStatus;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
}

export type NormalizedPaymentEvent =
  | {
      type: 'checkout.completed';
      checkoutId: string;
      customerId?: string;
      paymentId?: string;
      subscription?: SubscriptionState;
    }
  | {type: 'subscription.updated'; subscription: SubscriptionState}
  | {type: 'subscription.canceled'; subscriptionId: string}
  | {
      type: 'order.refunded';
      checkoutId?: string;
      paymentId?: string;
      subscriptionId?: string;
    };

const subscriptionStatuses: SubscriptionStatus[] = ['active', 'past_due', 'canceled'];

function isSubscriptionState(value: unknown): value is SubscriptionState {
  if (typeof value !== 'object' || value === null) return false;
  const state = value as Record<string, unknown>;
  return (
    typeof state.id === 'string' &&
    typeof state.currentPeriodEnd === 'string' &&
    typeof state.cancelAtPeriodEnd === 'boolean' &&
    subscriptionStatuses.includes(state.status as SubscriptionStatus)
  );
}

export function isNormalizedPaymentEvent(
  value: unknown,
): value is NormalizedPaymentEvent {
  if (typeof value !== 'object' || value === null) return false;
  const event = value as Record<string, unknown>;

  switch (event.type) {
    case 'checkout.completed':
      return (
        typeof event.checkoutId === 'string' &&
        (event.customerId === undefined || typeof event.customerId === 'string') &&
        (event.paymentId === undefined || typeof event.paymentId === 'string') &&
        (event.subscription === undefined || isSubscriptionState(event.subscription))
      );
    case 'subscription.updated':
      return isSubscriptionState(event.subscription);
    case 'subscription.canceled':
      return typeof event.subscriptionId === 'string';
    case 'order.refunded':
      return (
        (typeof event.checkoutId === 'string' ||
          typeof event.paymentId === 'string') &&
        (event.subscriptionId === undefined || typeof event.subscriptionId === 'string')
      );
    default:
      return false;
  }
}
