'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';

export function BillingPortalButton() {
  const t = useTranslations('auth.account');
  const locale = useLocale();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function open() {
    setPending(true);
    setError(null);

    const response = await fetch('/api/billing/portal', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: JSON.stringify({locale}),
    });

    if (response.ok) {
      const {url} = (await response.json()) as {url: string};
      window.location.assign(url);
      return;
    }

    setPending(false);
    setError(
      response.status === 404
        ? t('noBillingProfile')
        : response.status === 503
          ? t('billingUnavailable')
          : t('billingFailed'),
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        className="btn btn-ghost"
        onClick={open}
        disabled={pending}
      >
        {pending ? t('billingPending') : t('manageBilling')}
      </button>
      {error ? <p className="form-error">{error}</p> : null}
    </div>
  );
}
