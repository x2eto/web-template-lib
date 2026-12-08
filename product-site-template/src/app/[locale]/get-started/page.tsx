import {getTranslations} from 'next-intl/server';
import {
  ArrowUpRight,
  Blocks,
  Compass,
  Info,
  SlidersHorizontal,
} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {getExternalLinks, site} from '@/config/site';
import type {Locale} from '@/content/types';
import {pageMetadata} from '@/lib/metadata';

type Props = {params: Promise<{locale: Locale}>};

export async function generateMetadata({params}: Props) {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'getStarted'});
  return pageMetadata(locale, '/get-started', t('title'), t('description'));
}

export default async function GetStartedPage() {
  const t = await getTranslations('getStarted');
  const links = getExternalLinks();
  return (
    <>
      <section className="page-intro container">
        <p className="eyebrow">{t('eyebrow')}</p>
        <h1>{t('title')}</h1>
        <p className="page-description">{t('description')}</p>
      </section>
      <section className="get-started-content container">
        <div className="demo-notice">
          <Info size={20} />
          <div>
            <h2>{t('noticeTitle')}</h2>
            <p>{t('noticeBody', {brand: site.name})}</p>
          </div>
        </div>
        <div className="getting-started-grid">
          {(
            [
              {key: 'one', icon: Blocks, href: '/features'},
              {key: 'two', icon: Compass, href: '/use-cases'},
              {key: 'three', icon: SlidersHorizontal, href: '/'},
            ] as const
          ).map(({key, icon: Icon, href}, index) => (
            <div className="getting-started-card" key={key}>
              <div className="getting-started-top">
                <Icon size={27} strokeWidth={1.5} />
                <span>{String(index + 1).padStart(2, '0')}</span>
              </div>
              <h2>{t(`${key}Title`)}</h2>
              <p>{t(`${key}Body`)}</p>
              <Link href={href} className="text-link">
                {t(`${key}Link`)}
                <ArrowUpRight size={16} />
              </Link>
            </div>
          ))}
        </div>
        <div className="configured-links">
          <h2>{t(links.length ? 'linksTitle' : 'configTitle')}</h2>
          {links.length ? (
            <div className="hero-actions">
              {links.map(([key, href]) => (
                <a key={key} href={href} className="button" rel="noreferrer">
                  {t(key)}
                  <ArrowUpRight size={17} />
                </a>
              ))}
            </div>
          ) : (
            <p>{t('configBody')}</p>
          )}
        </div>
      </section>
    </>
  );
}
