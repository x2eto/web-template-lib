'use client';

import {useTranslations} from 'next-intl';
import {ArrowLeft} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {BrandMark} from '@/components/brand';

export default function NotFound() {
  const t = useTranslations('notFound');
  return (
    <section className="not-found container">
      <span className="not-found-mark">
        <BrandMark />
      </span>
      <p className="eyebrow">{t('eyebrow')}</p>
      <h1>{t('title')}</h1>
      <p>{t('description')}</p>
      <Link href="/" className="button">
        <ArrowLeft size={16} />
        {t('button')}
      </Link>
    </section>
  );
}
