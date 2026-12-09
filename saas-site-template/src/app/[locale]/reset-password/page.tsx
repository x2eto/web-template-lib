import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import {ResetPasswordForm} from '@/components/auth/reset-password-form';
import type {Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/metadata';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: Locale}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'auth.reset'});
  return pageMetadata(locale, '/reset-password', t('title'), t('body'));
}

export default async function ResetPasswordPage({
  params,
  searchParams,
}: {
  params: Promise<{locale: Locale}>;
  searchParams: Promise<{token?: string}>;
}) {
  const {locale} = await params;
  const {token} = await searchParams;
  const t = await getTranslations({locale, namespace: 'auth.reset'});

  return (
    <section className="mx-auto w-full max-w-md px-6 py-16 lg:py-24">
      <p className="eyebrow">{t('eyebrow')}</p>
      <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">
        {t('title')}
      </h1>
      <p className="mt-3 mb-8 text-ink-muted">{t('body')}</p>
      <div className="panel p-6">
        <ResetPasswordForm token={token} />
      </div>
    </section>
  );
}
