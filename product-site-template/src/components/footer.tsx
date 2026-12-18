import {getTranslations} from 'next-intl/server';
import {ArrowUpRight, ArrowUp} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {Brand} from './brand';
import {site} from '@/config/site';

export async function Footer() {
  const t = await getTranslations('footer');
  const nav = await getTranslations('nav');
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <Link href="/">
              <Brand />
            </Link>
            <p>{t('tagline')}</p>
          </div>
          <div className="footer-column">
            <h2>{t('product')}</h2>
            <Link href="/features">{nav('features')}</Link>
            <Link href="/integrations">{nav('integrations')}</Link>
            <Link href="/use-cases">{nav('useCases')}</Link>
          </div>
          <div className="footer-column">
            <h2>{t('resources')}</h2>
            <Link href="/compare">{nav('compare')}</Link>
            <Link href="/get-started">
              {nav('getStarted')}
              <ArrowUpRight size={13} />
            </Link>
            <a href="#top">
              {t('backTop')}
              <ArrowUp size={13} />
            </a>
          </div>
          <div className="footer-column">
            <h2>{t('legal')}</h2>
            <Link href="/privacy">{t('privacy')}</Link>
            <Link href="/terms">{t('terms')}</Link>
            <Link href="/refunds">{t('refunds')}</Link>
            <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            {t('copyright', {year: new Date().getFullYear(), brand: site.name})}
          </span>
          <span>{t('note', {brand: site.name})}</span>
        </div>
      </div>
    </footer>
  );
}
