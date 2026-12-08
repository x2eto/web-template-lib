import {getTranslations} from 'next-intl/server';
import {ArrowUpRight} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {BrandMark} from './brand';

export async function CtaSection() {
  const t = await getTranslations('home');
  return (
    <section className="cta-section section-shell">
      <div className="container cta-inner">
        <div>
          <p className="eyebrow">{t('ctaEyebrow')}</p>
          <h2>{t('ctaTitle')}</h2>
          <p className="section-description">{t('ctaBody')}</p>
          <Link href="/get-started" className="button button-accent">
            {t('ctaButton')}
            <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="cta-symbol" aria-hidden="true">
          <BrandMark />
        </div>
      </div>
    </section>
  );
}
