import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import {CheckoutButton} from '@/components/checkout-button';
import {GrantList} from '@/components/grant-list';
import {offers} from '@/config/offers';
import {getCapabilityStatus} from '@/config/runtime';
import type {Locale} from '@/i18n/routing';
import {Link} from '@/i18n/navigation';
import {formatPrice} from '@/lib/format';
import {pageMetadata} from '@/lib/metadata';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: Locale}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'metadata'});
  return pageMetadata(locale, '/pricing', t('pricingTitle'), t('pricingDescription'));
}

export default async function PricingPage({
  params,
}: {
  params: Promise<{locale: Locale}>;
}) {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'pricing'});
  const {payment} = getCapabilityStatus();

  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-16 lg:py-24">
      <p className="eyebrow">{t('eyebrow')}</p>
      <h1 className="mt-4 font-display text-4xl font-medium tracking-tight">
        {t('title')}
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-muted">{t('subtitle')}</p>

      <div className="mt-10 grid gap-4 lg:grid-cols-3">
        {offers.map((offer) => (
          <article
            key={offer.id}
            className={`panel flex flex-col gap-5 p-6 ${
              offer.featured ? 'border-ink' : ''
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-xl font-medium">
                  {t(`offers.${offer.id}.name`)}
                </h2>
                {offer.featured ? (
                  <span className="eyebrow text-signal">{t('featured')}</span>
                ) : null}
              </div>
              <p className="text-sm text-ink-muted">
                {t(`offers.${offer.id}.description`)}
              </p>
            </div>

            <p className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-medium">
                {formatPrice(
                  locale,
                  offer.displayPrice.amount,
                  offer.displayPrice.currency,
                )}
              </span>
              <span className="text-sm text-ink-muted">
                {t(`interval.${offer.interval}`)}
              </span>
            </p>

            <div className="ledger">
              <div className="ledger-head">
                <span>{t('grantsTitle')}</span>
              </div>
              <div className="ledger-tear" />
              <GrantList locale={locale} grants={offer.grants} />
            </div>

            {payment.ready ? <CheckoutButton offerId={offer.id} /> : null}
          </article>
        ))}
      </div>

      <p className="mt-8 max-w-2xl text-sm leading-relaxed text-ink-muted">
        {t.rich('renewalNotice', {
          refunds: (chunks) => (
            <Link href="/refunds" className="underline">
              {chunks}
            </Link>
          ),
        })}
      </p>

      {!payment.ready ? (
        <p className="panel mt-8 p-6 text-sm text-ink-muted">
          {payment.enabled
            ? t('checkoutIncomplete', {missing: payment.missing.join(', ')})
            : t('checkoutDisabled')}
        </p>
      ) : null}
    </section>
  );
}
