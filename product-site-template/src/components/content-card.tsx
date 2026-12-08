import {ArrowUpRight} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import type {CollectionKey, ContentEntry} from '@/content/types';
import {ContentIcon} from './content-icon';

export function ContentCard({
  entry,
  collection,
  label,
}: {
  entry: ContentEntry;
  collection: CollectionKey;
  label: string;
}) {
  return (
    <Link className="content-card" href={`/${collection}/${entry.slug}`}>
      <div className="content-card-top">
        <span className="card-icon">
          <ContentIcon name={entry.icon} />
        </span>
        <span className="tag">{entry.tag}</span>
      </div>
      <h3>{entry.title}</h3>
      <p>{entry.summary}</p>
      <span className="card-link">
        {label}
        <ArrowUpRight size={17} />
      </span>
    </Link>
  );
}
