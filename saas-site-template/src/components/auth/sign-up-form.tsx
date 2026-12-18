'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {getPathname, Link, useRouter} from '@/i18n/navigation';
import {authClient} from '@/lib/auth-client';

export function SignUpForm() {
  const t = useTranslations('auth.signUp');
  const errors = useTranslations('auth.errors');
  const locale = useLocale();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!agreed || pending) return;
    setPending(true);
    setError(null);

    const {error: signUpError} = await authClient.signUp.email({
      name,
      email,
      password,
      callbackURL: `${window.location.origin}${getPathname({
        href: '/account',
        locale,
      })}`,
    });
    setPending(false);

    if (signUpError) {
      setError(
        signUpError.code === 'USER_ALREADY_EXISTS'
          ? errors('userExists')
          : errors('generic'),
      );
      return;
    }

    router.push(`/verify-email?email=${encodeURIComponent(email)}`);
  }

  return (
    <div className="space-y-6">
      <form className="space-y-4" onSubmit={onSubmit}>
        <label className="field">
          <span className="field-label">{t('name')}</span>
          <input
            className="field-input"
            type="text"
            name="name"
            autoComplete="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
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
            autoComplete="new-password"
            minLength={8}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        <label className="flex items-start gap-3 text-sm text-ink-muted">
          <input
            type="checkbox"
            name="terms"
            className="mt-1 accent-ink"
            checked={agreed}
            required
            onChange={(event) => setAgreed(event.target.checked)}
          />
          <span>
            {t.rich('agree', {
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
          </span>
        </label>
        {error ? <p className="form-error">{error}</p> : null}
        <button
          type="submit"
          className="btn btn-primary w-full justify-center"
          disabled={pending || !agreed}
        >
          {t('submit')}
        </button>
      </form>

      <p className="text-sm text-ink-muted">
        {t('haveAccount')}{' '}
        <Link href="/sign-in" className="underline hover:text-ink">
          {t('signInLink')}
        </Link>
      </p>
    </div>
  );
}
