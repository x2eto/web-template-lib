'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {getPathname} from '@/i18n/navigation';
import {authClient} from '@/lib/auth-client';

export function ResendVerificationForm({email: initialEmail}: {email?: string}) {
  const t = useTranslations('auth.verify');
  const locale = useLocale();
  const [email, setEmail] = useState(initialEmail ?? '');
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);

    await authClient.sendVerificationEmail({
      email,
      callbackURL: `${window.location.origin}${getPathname({
        href: '/account',
        locale,
      })}`,
    });

    setPending(false);
    setSent(true);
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
      {sent ? <p className="form-note">{t('resent')}</p> : null}
      <button
        type="submit"
        className="btn btn-ghost w-full justify-center"
        disabled={pending}
      >
        {t('resend')}
      </button>
    </form>
  );
}
