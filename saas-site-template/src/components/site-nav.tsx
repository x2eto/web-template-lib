'use client';

import {useState} from 'react';
import {Menu, X} from 'lucide-react';
import {usePathname} from '@/i18n/navigation';

export function SiteNav({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const open = openedAt === pathname;

  return (
    <>
      <button
        type="button"
        className="nav-toggle inline-flex size-9 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink"
        aria-expanded={open}
        aria-controls="site-nav"
        aria-label={label}
        onClick={() => setOpenedAt(open ? null : pathname)}
      >
        {open ? <X size={16} /> : <Menu size={16} />}
      </button>
      <nav
        id="site-nav"
        className="site-nav"
        data-open={open ? 'true' : 'false'}
      >
        {children}
      </nav>
    </>
  );
}
