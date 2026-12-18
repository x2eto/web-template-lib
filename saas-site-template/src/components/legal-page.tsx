import {getTranslations} from 'next-intl/server';
import {site} from '@/config/site';
import type {Locale} from '@/i18n/routing';
import type {LegalDoc} from '@/lib/legal';

export async function LegalPage({doc, locale}: {doc: LegalDoc; locale: Locale}) {
  const t = await getTranslations({locale, namespace: 'legal'});
  return (
    <section className="mx-auto w-full max-w-3xl px-6 py-16 lg:py-24">
      <p className="eyebrow">{t('eyebrow')}</p>
      <h1 className="mt-4 font-display text-4xl font-medium tracking-tight">
        {doc.title}
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-muted">{doc.description}</p>

      <div className="panel mt-8 p-6 text-sm leading-relaxed text-ink-muted">
        <p className="font-medium text-ink">{t('noticeTitle')}</p>
        <p className="mt-1">{t('noticeBody')}</p>
      </div>

      <div className="mt-6 space-y-1 text-sm text-ink-muted">
        <p>
          {t('operator')}: {site.legal.operatorName}
        </p>
        <p>
          {t('address')}: {site.legal.address}
        </p>
        <p>
          {t('contact')}:{' '}
          <a className="underline" href={`mailto:${site.supportEmail}`}>
            {site.supportEmail}
          </a>
        </p>
        <p>
          {t('updated')} {site.legal.updatedAt}
        </p>
      </div>

      <div className="mt-12 space-y-10">
        {doc.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-display text-xl font-medium">{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p className="mt-3 text-sm leading-relaxed text-ink-muted" key={paragraph}>
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
    </section>
  );
}
