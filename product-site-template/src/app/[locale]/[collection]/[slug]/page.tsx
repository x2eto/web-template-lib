import {hasLocale} from 'next-intl';
import {getTranslations} from 'next-intl/server';
import {routing} from '@/i18n/routing';
import {notFound} from 'next/navigation';
import {ArrowLeft, ArrowUpRight, Check} from 'lucide-react';
import {getCatalog} from '@/content';
import {collectionKeys, isCollection, type Locale} from '@/content/types';
import {site} from '@/config/site';
import {Link} from '@/i18n/navigation';
import {pageMetadata} from '@/lib/metadata';
import {ContentIcon} from '@/components/content-icon';
import {ContentCard} from '@/components/content-card';

type Props = {
  params: Promise<{locale: Locale; collection: string; slug: string}>;
};

export function generateStaticParams({params}: {params: {locale: string}}) {
  if (!hasLocale(routing.locales, params.locale)) return [];
  const catalog = getCatalog(params.locale);
  return collectionKeys.flatMap((collection) =>
    catalog[collection].entries.map(({slug}) => ({collection, slug})),
  );
}

export async function generateMetadata({params}: Props) {
  const {locale, collection, slug} = await params;
  if (!isCollection(collection)) notFound();
  const entry = getCatalog(locale)[collection].entries.find(
    (item) => item.slug === slug,
  );
  if (!entry) notFound();
  return pageMetadata(
    locale,
    `/${collection}/${slug}`,
    entry.title,
    entry.summary,
  );
}

export default async function DetailPage({params}: Props) {
  const {locale, collection, slug} = await params;
  if (!isCollection(collection)) notFound();
  const catalog = getCatalog(locale);
  const content = catalog[collection];
  const entry = content.entries.find((item) => item.slug === slug);
  if (!entry) notFound();
  const t = await getTranslations('detail');
  const common = await getTranslations('common');
  return (
    <>
      <article className="detail-page container">
        <Link href={`/${collection}`} className="back-link">
          <ArrowLeft size={15} />
          {t('back', {collection: content.title})}
        </Link>
        <header className="detail-header">
          <span className="detail-icon">
            <ContentIcon name={entry.icon} size={30} />
          </span>
          <p className="eyebrow">{entry.tag}</p>
          <h1>{entry.title}</h1>
          <p className="page-description">{entry.summary}</p>
        </header>
        <div className="detail-body">
          <div className="article-copy">
            <p className="article-lead">{entry.intro}</p>
            {entry.sections.map((section) => (
              <section key={section.title}>
                <h2>{section.title}</h2>
                <p>{section.body}</p>
              </section>
            ))}
            {entry.steps && (
              <section className="steps-section">
                <h2>{t('steps')}</h2>
                <ol className="article-steps">
                  {entry.steps.map((step, index) => (
                    <li key={step.title}>
                      <span className="step-number">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <h3>{step.title}</h3>
                        <p>{step.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>
          <aside className="detail-aside">
            <div className="aside-inner">
              <span className="small-icon">
                <Check size={22} />
              </span>
              <h2>{t('ctaTitle')}</h2>
              <p>{t('ctaBody')}</p>
              <Link href="/get-started" className="button">
                {t('cta')}
                <ArrowUpRight size={16} />
              </Link>
              <p className="aside-note">{t('note')}</p>
            </div>
          </aside>
        </div>
        {entry.comparison && (
          <section className="comparison-section">
            <h2>{t('comparison')}</h2>
            <div
              className="table-scroll"
              tabIndex={0}
              role="region"
              aria-label={t('comparison')}
            >
              <table>
                <thead>
                  <tr>
                    <th scope="col">{t('dimension')}</th>
                    <th scope="col">{site.name}</th>
                    <th scope="col">{entry.alternativeName}</th>
                  </tr>
                </thead>
                <tbody>
                  {entry.comparison.map((row) => (
                    <tr key={row.label}>
                      <th scope="row">{row.label}</th>
                      <td>{row.relay}</td>
                      <td>{row.alternative}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="catalog-note">{t('note')}</p>
          </section>
        )}
      </article>
      <section className="section-shell related-section">
        <div className="container">
          <div className="section-heading">
            <p className="eyebrow">{t('relatedBody')}</p>
            <h2>{t('related')}</h2>
          </div>
          <div className="related-grid">
            {entry.related.map((related) => {
              const item = catalog[related.collection].entries.find(
                (candidate) => candidate.slug === related.slug,
              )!;
              return (
                <ContentCard
                  key={`${related.collection}/${related.slug}`}
                  entry={item}
                  collection={related.collection}
                  label={common('readMore')}
                />
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
