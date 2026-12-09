import {site} from '@/config/site';

export function Brand() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <rect x="1" y="1" width="18" height="18" rx="5" stroke="currentColor" />
        <path
          d="M5.5 7.5H14.5M5.5 10.5H14.5M5.5 13.5H10.5"
          stroke="currentColor"
          strokeLinecap="round"
        />
      </svg>
      <span className="font-display text-lg font-medium tracking-tight">
        {site.name}
      </span>
    </span>
  );
}
