import type {Metadata} from 'next';
import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {getTranslations} from 'next-intl/server';
import {
  hasEntitlement,
  listActiveEntitlementKeys,
} from '@/commerce/entitlements';
import {entitlementKeys} from '@/config/offers';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {entitlementLabelKey} from '@/lib/entitlement-labels';
import {localizedPath, pageMetadata} from '@/lib/metadata';
import {getSession} from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: Locale}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'workspace'});
  return {
    ...pageMetadata(locale, '/workspace', t('title'), t('body')),
    robots: {index: false, follow: false},
  };
}

export default async function WorkspacePage({
  params,
}: {
  params: Promise<{locale: Locale}>;
}) {
  const {locale} = await params;
  const session = await getSession(await headers());
  if (!session) redirect(localizedPath(locale, '/sign-in'));

  const t = await getTranslations({locale, namespace: 'workspace'});
  const grants = await getTranslations({locale, namespace: 'grants'});
  const granted = await hasEntitlement(
    session.user.id,
    entitlementKeys.workspaceAccess,
  );

  if (!granted) {
    return (
      <section className="mx-auto w-full max-w-2xl px-6 py-16 lg:py-24">
        <p className="eyebrow">{t('eyebrow')}</p>
        <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">
          {t('lockedTitle')}
        </h1>
        <p className="mt-3 text-ink-muted">{t('lockedBody')}</p>

        <div className="panel mt-8 space-y-4 p-6">
          <p className="form-note">{t('gateNote')}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/pricing" className="btn btn-primary">
              {t('seePricing')}
            </Link>
            <Link href="/account" className="btn btn-ghost">
              {t('backToAccount')}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const active = await listActiveEntitlementKeys(session.user.id);

  return (
    <section className="mx-auto w-full max-w-3xl px-6 py-16 lg:py-24">
      <p className="eyebrow">{t('eyebrow')}</p>
      <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">
        {t('title')}
      </h1>
      <p className="mt-3 text-ink-muted">{t('body')}</p>

      <div className="ledger mt-8">
        <div className="ledger-head">
          <span>{t('grantsTitle')}</span>
          <span>{t('grantsCount', {count: active.length})}</span>
        </div>
        <div className="ledger-tear" />
        <ul className="ledger-rows">
          {active.map((key) => (
            <li key={key} className="ledger-row">
              <span className="ledger-label">
                {grants(`labels.${entitlementLabelKey(key)}`)}
              </span>
              <span className="ledger-expiry">{t('active')}</span>
              <span className="ledger-key">{key}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="panel mt-8 space-y-4 p-6">
        <p className="form-note">{t('gateNote')}</p>
        <Link href="/account" className="btn btn-ghost">
          {t('backToAccount')}
        </Link>
      </div>
    </section>
  );
}
