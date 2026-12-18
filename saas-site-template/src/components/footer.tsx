import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {site} from '@/config/site';

export async function Footer() {
  const t = await getTranslations('footer');

  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-6 py-8 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
        <p>{t('rights', {year: new Date().getFullYear(), name: site.name})}</p>
        <nav
          aria-label={t('legal')}
          className="flex flex-wrap items-center gap-x-5 gap-y-2"
        >
          <Link href="/privacy" className="hover:text-ink">
            {t('privacy')}
          </Link>
          <Link href="/terms" className="hover:text-ink">
            {t('terms')}
          </Link>
          <Link href="/refunds" className="hover:text-ink">
            {t('refunds')}
          </Link>
          <a
            className="transition-colors hover:text-ink"
            href={`mailto:${site.supportEmail}`}
          >
            {site.supportEmail}
          </a>
        </nav>
      </div>
    </footer>
  );
}
