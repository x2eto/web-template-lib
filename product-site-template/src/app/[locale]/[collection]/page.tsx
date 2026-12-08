import {Suspense} from 'react';
import {getTranslations} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {getCatalog} from '@/content';
import {collectionKeys, isCollection, type Locale} from '@/content/types';
import {pageMetadata} from '@/lib/metadata';
import {CatalogBrowser} from '@/components/catalog-browser';
import {CtaSection} from '@/components/cta-section';

type Props = {params: Promise<{locale: Locale; collection: string}>};

export function generateStaticParams() {
  return collectionKeys.map((collection) => ({collection}));
}

export async function generateMetadata({params}: Props) {
  const {locale, collection} = await params;
  if (!isCollection(collection)) notFound();
  const content = getCatalog(locale)[collection];
  return pageMetadata(
    locale,
    `/${collection}`,
    content.title,
    content.description,
  );
}

export default async function CollectionPage({params}: Props) {
  const {locale, collection} = await params;
  if (!isCollection(collection)) notFound();
  const content = getCatalog(locale)[collection];
  const t = await getTranslations('collection');
  return (
    <>
      <section className="page-intro container">
        <p className="eyebrow">{content.eyebrow}</p>
        <h1>{content.title}</h1>
        <p className="page-description">{content.description}</p>
      </section>
      <section className="catalog-section container">
        <Suspense
          fallback={<div className="catalog-loading" aria-busy="true" />}
        >
          <CatalogBrowser entries={content.entries} collection={collection} />
        </Suspense>
        <p className="catalog-note">{t('demoNote')}</p>
      </section>
      <CtaSection />
    </>
  );
}
