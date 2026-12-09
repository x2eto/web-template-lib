import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';

export default async function NotFound() {
  const t = await getTranslations('notFound');

  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-24">
      <p className="eyebrow">404</p>
      <h1 className="mt-4 font-display text-3xl font-medium tracking-tight">
        {t('title')}
      </h1>
      <p className="mt-3 max-w-xl text-ink-muted">{t('body')}</p>
      <Link href="/" className="btn btn-ghost mt-6">
        {t('backHome')}
      </Link>
    </section>
  );
}
