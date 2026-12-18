import {getTranslations} from 'next-intl/server';
import {Info} from 'lucide-react';
import {site} from '@/config/site';
import type {LegalDoc} from '@/lib/legal';
import type {Locale} from '@/content/types';

export async function LegalPage({doc, locale}: {doc: LegalDoc; locale: Locale}) {
  const t = await getTranslations({locale, namespace: 'legal'});
  return (
    <>
      <section className="page-intro container">
        <p className="eyebrow">{t('eyebrow')}</p>
        <h1>{doc.title}</h1>
        <p className="page-description">{doc.description}</p>
      </section>
      <section className="container legal-content">
        <aside className="demo-notice">
          <Info size={20} />
          <div>
            <h2>{t('noticeTitle')}</h2>
            <p>{t('noticeBody')}</p>
          </div>
        </aside>
        <div className="legal-meta">
          <span>
            {t('operator')}: {site.legal.operatorName}
          </span>
          <span>
            {t('address')}: {site.legal.address}
          </span>
          <span>
            {t('contact')}:{' '}
            <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>
          </span>
          <span>
            {t('updated')} {site.legal.updatedAt}
          </span>
        </div>
        {doc.sections.map((section) => (
          <section className="legal-section" key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
      </section>
    </>
  );
}
