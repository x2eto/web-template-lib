import {site} from '@/config/site';

export function BrandMark({className = ''}: {className?: string}) {
  return (
    <svg
      className={className}
      width="30"
      height="30"
      viewBox="0 0 30 30"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 5h10v6H10v14H4V5Zm12 0h10v20H16v-6h4v-8h-4V5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Brand() {
  return (
    <span className="brand">
      <BrandMark />
      <span>{site.name}</span>
      <span className="brand-dot" />
    </span>
  );
}
