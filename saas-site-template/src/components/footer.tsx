import {getTranslations} from 'next-intl/server';
import {site} from '@/config/site';

export async function Footer() {
  const t = await getTranslations('footer');

  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-6 py-8 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
        <p>{t('rights', {year: new Date().getFullYear(), name: site.name})}</p>
        <a className="transition-colors hover:text-ink" href={`mailto:${site.supportEmail}`}>
          {site.supportEmail}
        </a>
      </div>
    </footer>
  );
}
