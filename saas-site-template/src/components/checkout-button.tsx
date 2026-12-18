'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';

export function CheckoutButton({offerId}: {offerId: string}) {
  const t = useTranslations('pricing');
  const locale = useLocale();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setPending(true);
    setError(null);

    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: JSON.stringify({offerId, locale}),
    });

    if (response.ok) {
      const {url} = (await response.json()) as {url: string};
      window.location.assign(url);
      return;
    }

    setPending(false);
    setError(
      response.status === 401 ? t('checkoutSignIn') : t('checkoutFailed'),
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        className="btn btn-primary w-full justify-center"
        onClick={start}
        disabled={pending}
      >
        {pending ? t('checkoutPending') : t('checkout')}
      </button>
      <p className="text-xs leading-relaxed text-ink-muted">
        {t.rich('checkoutNotice', {
          terms: (chunks) => (
            <Link href="/terms" className="underline">
              {chunks}
            </Link>
          ),
          refunds: (chunks) => (
            <Link href="/refunds" className="underline">
              {chunks}
            </Link>
          ),
        })}
      </p>
      {error ? (
        <p className="form-error">
          {error}{' '}
          {error === t('checkoutSignIn') ? (
            <Link href="/sign-in" className="underline">
              {t('checkoutSignInLink')}
            </Link>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}
