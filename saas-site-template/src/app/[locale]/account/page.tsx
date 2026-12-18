import type {Metadata} from 'next';
import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {getTranslations} from 'next-intl/server';
import {SignOutButton} from '@/components/auth/sign-out-button';
import {BillingPortalButton} from '@/components/billing-portal-button';
import {isEntitlementActive, listEntitlements} from '@/commerce/entitlements';
import {findCustomerId, listOrders} from '@/commerce/orders';
import {listSubscriptions} from '@/commerce/subscriptions';
import {entitlementKeys, getOffer} from '@/config/offers';
import {getCapabilityStatus, readRuntimeEnv} from '@/config/runtime';
import {site} from '@/config/site';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {entitlementLabelKey} from '@/lib/entitlement-labels';
import {formatDate, formatPrice} from '@/lib/format';
import {localizedPath, pageMetadata} from '@/lib/metadata';
import {getSession} from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: Locale}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'auth.account'});
  return {
    ...pageMetadata(locale, '/account', t('title'), t('subtitle')),
    robots: {index: false, follow: false},
  };
}

export default async function AccountPage({
  params,
}: {
  params: Promise<{locale: Locale}>;
}) {
  const {locale} = await params;
  const session = await getSession(await headers());
  if (!session) redirect(localizedPath(locale, '/sign-in'));

  const t = await getTranslations({locale, namespace: 'auth.account'});
  const offers = await getTranslations({locale, namespace: 'pricing'});
  const grants = await getTranslations({locale, namespace: 'grants'});

  const now = new Date();
  const [entitlements, subscriptions, orders] = await Promise.all([
    listEntitlements(session.user.id),
    listSubscriptions(session.user.id),
    listOrders(session.user.id),
  ]);

  const {payment} = getCapabilityStatus();
  const provider = readRuntimeEnv().PAYMENT_PROVIDER;
  const customerId =
    payment.ready && provider !== 'none'
      ? await findCustomerId(session.user.id, provider)
      : undefined;

  const offerName = (offerId: string) =>
    getOffer(offerId)
      ? offers(`offers.${offerId}.name`)
      : offerId;

  const workspaceAccess = entitlements.some(
    (row) =>
      row.key === entitlementKeys.workspaceAccess && isEntitlementActive(row, now),
  );

  return (
    <section className="mx-auto w-full max-w-3xl px-6 py-16 lg:py-24">
      <p className="eyebrow">{t('eyebrow')}</p>
      <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">
        {t('title')}
      </h1>
      <p className="mt-3 text-ink-muted">{t('subtitle')}</p>

      <dl className="panel mt-8 divide-y divide-line">
        <div className="flex flex-wrap items-baseline justify-between gap-2 p-6">
          <dt className="field-label">{t('name')}</dt>
          <dd>{session.user.name}</dd>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 p-6">
          <dt className="field-label">{t('email')}</dt>
          <dd>{session.user.email}</dd>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 p-6">
          <dt className="field-label">{t('emailStatus')}</dt>
          <dd className="font-mono text-sm">
            {session.user.emailVerified ? t('verified') : t('unverified')}
          </dd>
        </div>
      </dl>

      <div className="mt-12 space-y-12">
        <section>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-medium">
              {t('accessTitle')}
            </h2>
            {workspaceAccess ? (
              <Link href="/workspace" className="btn btn-ghost">
                {t('openWorkspace')}
              </Link>
            ) : null}
          </div>

          {entitlements.length === 0 ? (
            <p className="panel mt-4 p-6 text-sm text-ink-muted">
              {t('accessEmpty')}
            </p>
          ) : (
            <div className="ledger mt-4">
              <div className="ledger-head">
                <span>{t('accessHead')}</span>
                <span>{t('accessStatus')}</span>
              </div>
              <div className="ledger-tear" />
              <ul className="ledger-rows">
                {entitlements.map((row) => (
                  <li key={row.id} className="ledger-row">
                    <span className="ledger-label">
                      {grants(`labels.${entitlementLabelKey(row.key)}`)}
                    </span>
                    <span className="ledger-expiry">
                      {row.revokedAt
                        ? t('accessRevoked', {
                            date: formatDate(locale, row.revokedAt),
                          })
                        : row.expiresAt && row.expiresAt <= now
                          ? t('accessEnded', {
                              date: formatDate(locale, row.expiresAt),
                            })
                          : row.expiresAt
                            ? t('accessActive', {
                                date: formatDate(locale, row.expiresAt),
                              })
                            : t('accessPerpetual')}
                    </span>
                    <span className="ledger-key">
                      {row.key} · {t(`source.${row.source}`)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-medium">
              {t('subscriptionsTitle')}
            </h2>
            {customerId ? <BillingPortalButton /> : null}
          </div>

          {subscriptions.length === 0 ? (
            <p className="panel mt-4 p-6 text-sm text-ink-muted">
              {t('subscriptionsEmpty')}
            </p>
          ) : (
            <div className="ledger mt-4">
              <div className="ledger-head">
                <span>{t('subscriptionsHead')}</span>
                <span>{t('subscriptionsStatus')}</span>
              </div>
              <div className="ledger-tear" />
              <ul className="ledger-rows">
                {subscriptions.map((row) => (
                  <li key={row.id} className="ledger-row">
                    <span className="ledger-label">{offerName(row.offerId)}</span>
                    <span className="ledger-expiry">
                      {row.status === 'active'
                        ? row.cancelAtPeriodEnd
                          ? t('endsOn', {
                              date: formatDate(locale, row.currentPeriodEnd),
                            })
                          : t('renewsOn', {
                              date: formatDate(locale, row.currentPeriodEnd),
                            })
                        : t(`subscriptionStatus.${row.status}`)}
                    </span>
                    <span className="ledger-key">
                      {row.provider}
                      {row.cancelAtPeriodEnd && row.status === 'active'
                        ? ` · ${t('cancelsAtPeriodEnd')}`
                        : ''}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section>
          <h2 className="font-display text-xl font-medium">
            {t('ordersTitle')}
          </h2>

          {orders.length === 0 ? (
            <p className="panel mt-4 p-6 text-sm text-ink-muted">
              {t('ordersEmpty')}
            </p>
          ) : (
            <div className="ledger mt-4">
              <div className="ledger-head">
                <span>{t('ordersHead')}</span>
                <span>{t('ordersStatus')}</span>
              </div>
              <div className="ledger-tear" />
              <ul className="ledger-rows">
                {orders.map((row) => (
                  <li key={row.id} className="ledger-row">
                    <span className="ledger-label">{offerName(row.offerId)}</span>
                    <span className="ledger-expiry">
                      {t(`orderStatus.${row.status}`)}
                    </span>
                    <span className="ledger-key">
                      {formatPrice(
                        locale,
                        row.amountCents / 100,
                        row.currency,
                      )}
                      {' · '}
                      {formatDate(locale, row.createdAt)}
                      {row.status === 'pending' ? (
                        <>
                          {' · '}
                          <Link
                            href={`/checkout/return?orderId=${row.id}`}
                            className="underline"
                          >
                            {t('viewOrder')}
                          </Link>
                        </>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section>
          <h2 className="font-display text-xl font-medium">
            {t('privacyTitle')}
          </h2>
          <p className="panel mt-4 p-6 text-sm leading-relaxed text-ink-muted">
            {t.rich('privacyBody', {
              email: (chunks) => (
                <a className="underline" href={`mailto:${site.supportEmail}`}>
                  {chunks}
                </a>
              ),
              privacy: (chunks) => (
                <Link href="/privacy" className="underline">
                  {chunks}
                </Link>
              ),
            })}
          </p>
        </section>
      </div>

      <div className="mt-12">
        <SignOutButton />
      </div>
    </section>
  );
}
