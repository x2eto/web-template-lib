import type {MetadataRoute} from 'next';
import {site} from '@/config/site';
import {routing} from '@/i18n/routing';
import {localizedPath} from '@/lib/metadata';

const paths = ['/', '/pricing', '/privacy', '/terms', '/refunds'];

export default function sitemap(): MetadataRoute.Sitemap {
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
