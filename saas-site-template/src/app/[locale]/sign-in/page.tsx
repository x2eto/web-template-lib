import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import {SignInForm} from '@/components/auth/sign-in-form';
import {getCapabilityStatus} from '@/config/runtime';
import type {Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/metadata';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: Locale}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'auth.signIn'});
  return pageMetadata(locale, '/sign-in', t('title'), t('subtitle'));
}

export default async function SignInPage({
  params,
}: {
  params: Promise<{locale: Locale}>;
}) {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'auth.signIn'});
  const capabilities = getCapabilityStatus();

  return (
    <section className="mx-auto w-full max-w-md px-6 py-16 lg:py-24">
      <p className="eyebrow">{t('eyebrow')}</p>
      <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">
        {t('title')}
      </h1>
      <p className="mt-3 mb-8 text-ink-muted">{t('subtitle')}</p>
      <div className="panel p-6">
        <SignInForm
          google={capabilities.google.ready}
          github={capabilities.github.ready}
        />
      </div>
    </section>
  );
}
