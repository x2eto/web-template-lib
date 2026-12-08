'use client';

import {useSyncExternalStore} from 'react';
import {Search, X} from 'lucide-react';
import {useSearchParams} from 'next/navigation';
import {useTranslations} from 'next-intl';
import type {CollectionKey, ContentEntry} from '@/content/types';
import {filterEntries} from '@/lib/filter';
import {ContentCard} from './content-card';

function subscribeFilters(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener('relay:filters-changed', onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener('relay:filters-changed', onChange);
  };
}

export function CatalogBrowser({
  entries,
  collection,
}: {
  entries: ContentEntry[];
  collection: CollectionKey;
}) {
  const t = useTranslations('collection');
  const routeParams = useSearchParams();
  // App Router URL snapshots update in a transition; the input needs a synchronous snapshot.
  const search = useSyncExternalStore(
    subscribeFilters,
    () => window.location.search,
    () => `?${routeParams.toString()}`,
  );
  const params = new URLSearchParams(search);
  const query = params.get('q') || '';
  const type = params.get('type') || '';
  const tags = [
    ...new Map(entries.map((entry) => [entry.tagId, entry.tag])).entries(),
  ];
  const visible = filterEntries(entries, query, type);

  function updateFilters(updates: Record<string, string>) {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const search = next.toString();
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`,
    );
    window.dispatchEvent(new Event('relay:filters-changed'));
  }

  return (
    <div className="catalog-browser">
      <h2 className="sr-only">{t('all')}</h2>
      <div className="catalog-controls">
        <div className="filter-tabs" role="group" aria-label={t('all')}>
          <button
            type="button"
            aria-pressed={!type}
            onClick={() => updateFilters({type: ''})}
          >
            {t('all')}
          </button>
          {tags.map(([id, label]) => (
            <button
              type="button"
              key={id}
              aria-pressed={type === id}
              onClick={() => updateFilters({type: id})}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="catalog-search">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">{t('searchLabel')}</span>
          <input
            type="search"
            value={query}
            placeholder={t('searchPlaceholder')}
            onChange={(event) => updateFilters({q: event.target.value})}
          />
        </label>
      </div>
      <div className="catalog-results">
        <span aria-live="polite" role="status">
          {t('results', {count: visible.length})}
        </span>
        {(type || query) && (
          <button
            type="button"
            className="text-button"
            onClick={() => updateFilters({q: '', type: ''})}
          >
            {t('reset')}
            <X size={13} />
          </button>
        )}
      </div>
      {visible.length ? (
        <div className="catalog-grid">
          {visible.map((entry) => (
            <ContentCard
              key={entry.slug}
              entry={entry}
              collection={collection}
              label={t('read')}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Search size={30} strokeWidth={1.4} />
          <h2>{t('emptyTitle')}</h2>
          <p>{t('emptyBody')}</p>
          <button
            type="button"
            className="button button-secondary"
            onClick={() => updateFilters({q: '', type: ''})}
          >
            {t('reset')}
          </button>
        </div>
      )}
    </div>
  );
}
