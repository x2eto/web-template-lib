export const collectionKeys = [
  'features',
  'integrations',
  'use-cases',
  'compare',
] as const;
export type CollectionKey = (typeof collectionKeys)[number];
export type Locale = 'en' | 'zh';
export type IconName =
  | 'layers'
  | 'terminal'
  | 'workflow'
  | 'folder'
  | 'globe'
  | 'code'
  | 'pen'
  | 'compass'
  | 'columns';

export type ContentEntry = {
  slug: string;
  title: string;
  summary: string;
  tag: string;
  tagId: string;
  icon: IconName;
  intro: string;
  sections: {title: string; body: string}[];
  steps?: {title: string; body: string}[];
  comparison?: {label: string; relay: string; alternative: string}[];
  alternativeName?: string;
  related: {collection: CollectionKey; slug: string}[];
};

export type Collection = {
  eyebrow: string;
  title: string;
  description: string;
  entries: ContentEntry[];
};

export type Catalog = Record<CollectionKey, Collection>;

export function isCollection(value: string): value is CollectionKey {
  return collectionKeys.some((key) => key === value);
}
