export type FieldValue = string | number | boolean;

export interface CatalogField {
  key: string;
  label: string;
  format?: 'text' | 'number' | 'percent' | 'badge';
  filter?: boolean;
}

export interface CatalogEntry {
  slug: string;
  name: string;
  summary: string;
  description?: string;
  values: Record<string, FieldValue>;
  actions?: { tool: string; label: string; params?: Record<string, string> }[];
}

export interface CatalogCollection {
  slug: string;
  title: string;
  description: string;
  fields: CatalogField[];
  columns: string[];
  entries: CatalogEntry[];
}
