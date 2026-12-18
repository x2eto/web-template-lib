'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {getPathname, Link, useRouter} from '@/i18n/navigation';
import {authClient} from '@/lib/auth-client';

export function SignInForm({
  google,
  github,
}: {
  google: boolean;
  github: boolean;
}) {
  const t = useTranslations('auth.signIn');
  const errors = useTranslations('auth.errors');
  const locale = useLocale();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [unverified, setUnverified] = useState(false);
  const [pending, setPending] = useState(false);

  const accountUrl = () =>
    `${window.location.origin}${getPathname({href: '/account', locale})}`;

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setUnverified(false);

    const {error: signInError} = await authClient.signIn.email({
      email,
      password,
    });
    setPending(false);

    if (signInError) {
      if (signInError.code === 'EMAIL_NOT_VERIFIED') {
        setUnverified(true);
      } else {
        setError(
          signInError.code === 'INVALID_EMAIL_OR_PASSWORD'
            ? errors('invalidCredentials')
            : errors('generic'),
        );
      }
      return;
    }

    router.push('/account');
    router.refresh();
  }

  return (
    <div className="space-y-6">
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
        <label className="field">
          <span className="field-label">{t('password')}</span>
          <input
            className="field-input"
            type="password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {error ? <p className="form-error">{error}</p> : null}
        {unverified ? (
          <p className="form-error">
            {t('unverified')}{' '}
            <Link
              href={`/verify-email?email=${encodeURIComponent(email)}`}
              className="underline"
            >
              {t('resend')}
            </Link>
          </p>
        ) : null}
        <button type="submit" className="btn btn-primary w-full justify-center" disabled={pending}>
          {t('submit')}
        </button>
      </form>

      <div className="flex items-center justify-between text-sm">
        <Link href="/forgot-password" className="text-ink-muted hover:text-ink">
          {t('forgot')}
        </Link>
        <Link href="/sign-up" className="text-ink-muted hover:text-ink">
          {t('signUpLink')}
        </Link>
      </div>

      <p className="text-xs leading-relaxed text-ink-muted">
        {t.rich('notice', {
          terms: (chunks) => (
            <Link href="/terms" className="underline">
              {chunks}
            </Link>
          ),
          privacy: (chunks) => (
            <Link href="/privacy" className="underline">
              {chunks}
            </Link>
          ),
        })}
      </p>

      {google || github ? (
        <div className="space-y-3 border-t border-line pt-6">
          <p className="eyebrow">{t('or')}</p>
          {google ? (
            <button
              type="button"
              className="btn btn-ghost w-full justify-center"
              onClick={() =>
                authClient.signIn.social({
                  provider: 'google',
                  callbackURL: accountUrl(),
                })
              }
            >
              {t('continueWithGoogle')}
            </button>
          ) : null}
          {github ? (
            <button
              type="button"
              className="btn btn-ghost w-full justify-center"
              onClick={() =>
                authClient.signIn.social({
                  provider: 'github',
                  callbackURL: accountUrl(),
                })
              }
            >
              {t('continueWithGithub')}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
