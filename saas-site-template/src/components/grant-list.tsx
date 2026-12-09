import {getTranslations} from 'next-intl/server';
import type {EntitlementGrant} from '@/config/offers';
import type {Locale} from '@/i18n/routing';
import {entitlementLabelKey} from '@/lib/entitlement-labels';

export async function GrantList({
  locale,
  grants,
}: {
  locale: Locale;
  grants: readonly EntitlementGrant[];
}) {
  const t = await getTranslations({locale, namespace: 'grants'});

  return (
    <ul className="ledger-rows">
      {grants.map((grant) => (
        <li key={grant.key} className="ledger-row">
          <span className="ledger-label">
            {t(`labels.${entitlementLabelKey(grant.key)}`)}
          </span>
          <span className="ledger-expiry">
            {grant.expires === 'after'
              ? t('expiry.after', {days: grant.days})
              : t(`expiry.${grant.expires}`)}
          </span>
          <span className="ledger-key">{grant.key}</span>
        </li>
      ))}
    </ul>
  );
}
