import {catalog as en} from './en';
import {catalog as zh} from './zh';
import type {Catalog, Locale} from './types';

const catalogs: Record<Locale, Catalog> = {en, zh};

export function getCatalog(locale: Locale): Catalog {
  return catalogs[locale];
}
