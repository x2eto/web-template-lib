import type {Metadata} from 'next';
import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {getTranslations} from 'next-intl/server';
import {findOrder} from '@/commerce/orders';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {localizedPath, pageMetadata} from '@/lib/metadata';
import {getSession} from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: Locale}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'checkout.return'});
  return {
    ...pageMetadata(locale, '/checkout/return', t('title'), t('body')),
    robots: {index: false, follow: false},
  };
}

export default async function CheckoutReturnPage({
  params,
  searchParams,
}: {
  params: Promise<{locale: Locale}>;
  searchParams: Promise<{orderId?: string}>;
}) {
  const {locale} = await params;
  const {orderId} = await searchParams;
  const session = await getSession(await headers());
  if (!session) redirect(localizedPath(locale, '/sign-in'));

  const order = orderId ? await findOrder(orderId) : undefined;
  const owned = order?.userId === session.user.id;
  const t = await getTranslations({locale, namespace: 'checkout.return'});

  const state = !owned
    ? 'unknown'
    : order.status === 'paid'
      ? 'paid'
      : order.status === 'refunded'
        ? 'refunded'
        : order.status === 'failed'
          ? 'failed'
          : 'pending';

  return (
    <section className="mx-auto w-full max-w-2xl px-6 py-16 lg:py-24">
      <p className="eyebrow">{t('eyebrow')}</p>
      <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">
        {t(`state.${state}.title`)}
      </h1>
      <p className="mt-3 text-ink-muted">{t(`state.${state}.body`)}</p>

      <div className="panel mt-8 space-y-4 p-6">
        <p className="form-note">{t('authorityNote')}</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/account" className="btn btn-primary">
            {t('goToAccount')}
          </Link>
          {state === 'pending' ? (
            <Link href={`/checkout/return?orderId=${orderId}`} className="btn btn-ghost">
              {t('refresh')}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
