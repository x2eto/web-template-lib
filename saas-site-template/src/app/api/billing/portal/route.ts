import {NextResponse} from 'next/server';
import {getCapabilityStatus, readRuntimeEnv} from '@/config/runtime';
import {findCustomerId} from '@/commerce/orders';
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
  if (provider === 'none' || !getCapabilityStatus().payment.ready) {
    return NextResponse.json({error: 'payments unavailable'}, {status: 503});
  }

  const customerId = await findCustomerId(session.user.id, provider);
  if (!customerId) {
    return NextResponse.json({error: 'no billing profile'}, {status: 404});
  }

  const body = (await request.json().catch(() => null)) as {locale?: unknown} | null;
  const locale: Locale = routing.locales.includes(body?.locale as Locale)
    ? (body!.locale as Locale)
    : routing.defaultLocale;

  const portal = await getPaymentAdapter().createPortalSession({
    customerId,
    returnUrl: new URL(
      localizedPath(locale, '/account'),
      env.NEXT_PUBLIC_SITE_URL,
    ).toString(),
  });

  return NextResponse.json({url: portal.url});
}
