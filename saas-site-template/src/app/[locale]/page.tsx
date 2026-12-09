import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import {GrantList} from '@/components/grant-list';
import {getOffer} from '@/config/offers';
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
  return pageMetadata(locale, '/', t('homeTitle'), t('homeDescription'));
}

export default async function HomePage({
  params,
}: {
  params: Promise<{locale: Locale}>;
}) {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'home'});
  const yearly = getOffer('pro-yearly');
  const monthly = getOffer('pro-monthly');
  const lifetime = getOffer('lifetime');

  return (
    <>
      <section className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-16 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:py-24">
        <div className="space-y-6">
          <p className="eyebrow">{t('eyebrow')}</p>
          <h1 className="font-display text-4xl leading-[1.05] font-medium tracking-tight sm:text-5xl">
            {t('title')}
          </h1>
          <p className="max-w-xl text-lg text-ink-muted">{t('subtitle')}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/pricing" className="btn btn-primary">
              {t('primaryCta')}
            </Link>
            <a href="#access" className="btn btn-ghost">
              {t('secondaryCta')}
            </a>
          </div>
        </div>
        {yearly ? (
          <div className="ledger">
            <div className="ledger-head">
              <span>{t('ledgerTitle')}</span>
              <span>{yearly.id}</span>
            </div>
            <div className="ledger-tear" />
            <GrantList locale={locale} grants={yearly.grants} />
          </div>
        ) : null}
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 pb-16">
        <h2 className="font-display text-2xl font-medium tracking-tight">
          {t('waysTitle')}
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <article className="panel space-y-3 p-6">
            <p className="eyebrow">{t('subscriptionEyebrow')}</p>
            <h3 className="font-display text-xl font-medium">
              {t('subscriptionTitle')}
            </h3>
            <p className="text-ink-muted">{t('subscriptionBody')}</p>
            {monthly && yearly ? (
              <p className="font-mono text-sm text-ink-muted">
                {t('subscriptionPrice', {
                  monthly: formatPrice(
                    locale,
                    monthly.displayPrice.amount,
                    monthly.displayPrice.currency,
                  ),
                  yearly: formatPrice(
                    locale,
                    yearly.displayPrice.amount,
                    yearly.displayPrice.currency,
                  ),
                })}
              </p>
            ) : null}
          </article>
          <article className="panel space-y-3 p-6">
            <p className="eyebrow">{t('buyoutEyebrow')}</p>
            <h3 className="font-display text-xl font-medium">
              {t('buyoutTitle')}
            </h3>
            <p className="text-ink-muted">{t('buyoutBody')}</p>
            {lifetime ? (
              <p className="font-mono text-sm text-ink-muted">
                {t('buyoutPrice', {
                  price: formatPrice(
                    locale,
                    lifetime.displayPrice.amount,
                    lifetime.displayPrice.currency,
                  ),
                })}
              </p>
            ) : null}
          </article>
        </div>
      </section>

      <section id="access" className="mx-auto w-full max-w-6xl px-6 pb-24">
        <h2 className="font-display text-2xl font-medium tracking-tight">
          {t('accessTitle')}
        </h2>
        <dl className="mt-6 divide-y divide-line border-t border-line">
          {(['ruleOne', 'ruleTwo', 'ruleThree'] as const).map((key) => (
            <div key={key} className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-6">
              <dt className="font-mono text-sm text-ink-muted">{t(`${key}Label`)}</dt>
              <dd>{t(key)}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
