import { COLLECTIONS } from '../data/collections.ts';
import { TOOLS } from './tools.ts';
import { collectionHref } from '../lib/catalog.ts';

type NavLink = { label: string; href: string };
type NavItem = NavLink | { label: string; items: NavLink[] };

export const NAV: NavItem[] = [
  { label: 'Tools', href: '/tools/' },
  { label: 'Database', href: '/database/' },
  { label: 'Data & assumptions', href: '/about-data/' }
];

export const FOOTER_NAV = [
  { title: 'Tools', links: TOOLS.map((tool) => ({ label: tool.title, href: `/tools/${tool.id}/` })) },
  { title: 'Database', links: COLLECTIONS.map((collection) => ({ label: collection.title, href: collectionHref(collection.slug) })) },
  { title: 'Resources', links: [{ label: 'Data & assumptions', href: '/about-data/' }] }
].filter((group) => group.links.length > 0);
