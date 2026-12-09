'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {getPathname, Link} from '@/i18n/navigation';
import {authClient} from '@/lib/auth-client';

export function ForgotPasswordForm() {
  const t = useTranslations('auth.forgot');
  const locale = useLocale();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);

    await authClient.requestPasswordReset({
      email,
      redirectTo: `${window.location.origin}${getPathname({
        href: '/reset-password',
        locale,
      })}`,
    });

    setPending(false);
    setSent(true);
  }

  if (sent) {
    return (
      <div className="space-y-4">
        <h2 className="font-display text-lg font-medium">{t('sentTitle')}</h2>
        <p className="form-note">{t('sentBody')}</p>
        <Link href="/sign-in" className="btn btn-ghost">
          {t('backToSignIn')}
        </Link>
      </div>
    );
  }

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <label className="field">
        <span className="field-label">{t('email')}</span>
        <input
          className="field-input"
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>
      <button
        type="submit"
        className="btn btn-primary w-full justify-center"
        disabled={pending}
      >
        {t('submit')}
      </button>
      <p className="text-sm text-ink-muted">
        <Link href="/sign-in" className="underline hover:text-ink">
          {t('backToSignIn')}
        </Link>
      </p>
    </form>
  );
}
