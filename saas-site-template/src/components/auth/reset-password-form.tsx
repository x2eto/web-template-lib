'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {authClient} from '@/lib/auth-client';

export function ResetPasswordForm({token}: {token?: string}) {
  const t = useTranslations('auth.reset');
  const errors = useTranslations('auth.errors');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  if (!token) {
    return (
      <div className="space-y-4">
        <p className="form-error">{t('invalidToken')}</p>
        <Link href="/forgot-password" className="btn btn-ghost">
          {t('requestNewLink')}
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="space-y-4">
        <h2 className="font-display text-lg font-medium">{t('successTitle')}</h2>
        <p className="form-note">{t('successBody')}</p>
        <Link href="/sign-in" className="btn btn-primary">
          {t('backToSignIn')}
        </Link>
      </div>
    );
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const {error: resetError} = await authClient.resetPassword({
      newPassword: password,
      token,
    });
    setPending(false);

    if (resetError) {
      setError(errors('generic'));
      return;
    }

    setDone(true);
  }

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <label className="field">
        <span className="field-label">{t('password')}</span>
        <input
          className="field-input"
          type="password"
          name="password"
          autoComplete="new-password"
          minLength={8}
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      <button
        type="submit"
        className="btn btn-primary w-full justify-center"
        disabled={pending}
      >
        {t('submit')}
      </button>
    </form>
  );
}
