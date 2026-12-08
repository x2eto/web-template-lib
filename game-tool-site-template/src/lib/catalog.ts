import type { CatalogCollection, CatalogField, FieldValue } from '../data/types.ts';

export function collectionHref(slug: string): string {
  return `/database/${encodeURIComponent(slug)}/`;
}

export function entryHref(collection: string, slug: string): string {
  return `${collectionHref(collection)}${encodeURIComponent(slug)}/`;
}

export function formatField(value: FieldValue | undefined, format: CatalogField['format'] = 'text'): string {
  if (value === undefined) return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'number') {
    return format === 'percent'
      ? value.toLocaleString('en', { style: 'percent', maximumFractionDigits: 6 })
      : value.toLocaleString('en', { maximumFractionDigits: 6 });
  }
  return value;
}

export function filterOptions(collection: CatalogCollection, field: CatalogField): { value: string; label: string }[] {
  const values = new Map<string, string>();
  for (const entry of collection.entries) {
    const value = entry.values[field.key];
    if (value !== undefined && value !== '') values.set(String(value), formatField(value, field.format));
  }
  return [...values].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label, 'en', { numeric: true }));
}

export function compareValues(a: FieldValue | undefined, b: FieldValue | undefined, descending = false): number {
  if (a === undefined) return b === undefined ? 0 : 1;
  if (b === undefined) return -1;
  const result = typeof a === 'number' && typeof b === 'number'
    ? a - b
    : String(a).localeCompare(String(b), 'en', { numeric: true });
  return descending ? -result : result;
}
