import type {MetadataRoute} from 'next';
import {site} from '@/config/site';
import {getCatalog} from '@/content';
import {collectionKeys} from '@/content/types';
import {localizedPath} from '@/lib/metadata';
import {routing} from '@/i18n/routing';

export default function sitemap(): MetadataRoute.Sitemap {
  const catalog = getCatalog('en');
  const paths = [
    '/',
    '/get-started',
    '/privacy',
    '/terms',
    '/refunds',
    ...collectionKeys.flatMap((key) => [
      `/${key}`,
      ...catalog[key].entries.map((entry) => `/${key}/${entry.slug}`),
    ]),
  ];
  return paths.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: new URL(localizedPath(locale, path), site.url).toString(),
      alternates: {
        languages: {
          en: new URL(path, site.url).toString(),
          'zh-CN': new URL(localizedPath('zh', path), site.url).toString(),
        },
      },
      priority: path === '/' ? 1 : 0.7,
    })),
  );
}
