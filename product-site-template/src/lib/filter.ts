import type {ContentEntry} from '../content/types';

export function filterEntries(
  entries: ContentEntry[],
  query: string,
  tagId: string,
) {
  const search = query.trim().toLocaleLowerCase();
  return entries.filter(
    (entry) =>
      (!tagId || entry.tagId === tagId) &&
      (!search ||
        `${entry.title} ${entry.summary} ${entry.tag}`
          .toLocaleLowerCase()
          .includes(search)),
  );
}
