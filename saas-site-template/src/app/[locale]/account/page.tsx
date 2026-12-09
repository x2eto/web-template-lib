import type {Metadata} from 'next';
import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {getTranslations} from 'next-intl/server';
import {SignOutButton} from '@/components/auth/sign-out-button';
import type {Locale} from '@/i18n/routing';
import {getAuth} from '@/lib/auth';
import {localizedPath, pageMetadata} from '@/lib/metadata';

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
  const session = await getAuth().api.getSession({headers: await headers()});
  if (!session) redirect(localizedPath(locale, '/sign-in'));

  const t = await getTranslations({locale, namespace: 'auth.account'});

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

      <div className="mt-6">
        <SignOutButton />
      </div>
    </section>
  );
}
