import {NextResponse} from 'next/server';
import {getOffer, getProviderPrice} from '@/config/offers';
import {getCapabilityStatus, readRuntimeEnv} from '@/config/runtime';
import {
  attachCheckout,
  createPendingOrder,
  markOrderFailed,
} from '@/commerce/orders';
import {routing, type Locale} from '@/i18n/routing';
import {localizedPath} from '@/lib/metadata';
import {getSession} from '@/lib/session';
import {getPaymentAdapter} from '@/payments';

export async function POST(request: Request) {
  const session = await getSession(request.headers);
  if (!session) {
    return NextResponse.json({error: 'unauthorized'}, {status: 401});
  }

  const env = readRuntimeEnv();
  const provider = env.PAYMENT_PROVIDER;
  const {payment} = getCapabilityStatus();
  if (provider === 'none' || !payment.ready) {
    return NextResponse.json({error: 'payments unavailable'}, {status: 503});
  }

  const body = (await request.json().catch(() => null)) as {
    offerId?: unknown;
    locale?: unknown;
  } | null;

  const offer =
    typeof body?.offerId === 'string' ? getOffer(body.offerId) : undefined;
  if (!offer) {
    return NextResponse.json({error: 'unknown offer'}, {status: 400});
  }

  const priceId = getProviderPrice(offer, provider, process.env);
  if (!priceId) {
    return NextResponse.json({error: 'payments unavailable'}, {status: 503});
  }

  const locale: Locale = routing.locales.includes(body?.locale as Locale)
    ? (body!.locale as Locale)
    : routing.defaultLocale;

  const order = await createPendingOrder({
    userId: session.user.id,
    offer,
    provider,
  });

  const returnUrl = new URL(
    localizedPath(locale, '/checkout/return'),
    env.NEXT_PUBLIC_SITE_URL,
  );
  returnUrl.searchParams.set('orderId', order.id);

  try {
    const checkout = await getPaymentAdapter().createCheckout({
      orderId: order.id,
      offer,
      priceId,
      customerEmail: session.user.email,
      successUrl: returnUrl.toString(),
      cancelUrl: new URL(
        localizedPath(locale, '/pricing'),
        env.NEXT_PUBLIC_SITE_URL,
      ).toString(),
    });

    await attachCheckout(order.id, {providerCheckoutId: checkout.checkoutId});
    return NextResponse.json({url: checkout.url});
  } catch (error) {
    await markOrderFailed(order.id);
    console.error('[checkout] failed to create a session', error);
    return NextResponse.json({error: 'checkout unavailable'}, {status: 502});
  }
}
