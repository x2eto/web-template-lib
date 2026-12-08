import type {Metadata} from 'next';
import {site} from '@/config/site';
import type {Locale} from '@/content/types';

export function localizedPath(locale: Locale, pathname: string) {
  return locale === 'en' ? pathname : `/zh${pathname === '/' ? '' : pathname}`;
}

export function pageMetadata(
  locale: Locale,
  pathname: string,
  title: string,
  description: string,
): Metadata {
  const path = localizedPath(locale, pathname);
  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: {
        en: pathname,
        'zh-CN': localizedPath('zh', pathname),
        'x-default': pathname,
      },
    },
    openGraph: {
      title,
      description,
      url: path,
      siteName: site.name,
      locale: locale === 'zh' ? 'zh_CN' : 'en_US',
      alternateLocale: locale === 'zh' ? 'en_US' : 'zh_CN',
      type: 'website',
      images: [
        {
          url: localizedPath(locale, '/opengraph-image'),
          width: 1200,
          height: 630,
          alt: site.name,
        },
      ],
    },
    twitter: {card: 'summary_large_image', title, description},
  };
}
