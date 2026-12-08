'use client';

import {useRef, useState} from 'react';
import {useTranslations} from 'next-intl';
import {ArrowUpRight, Menu, X} from 'lucide-react';
import {Link, usePathname} from '@/i18n/navigation';
import {Brand} from './brand';
import {LanguageSwitcher, ThemeToggle} from './preferences';

const links = [
  {href: '/features', key: 'features'},
  {href: '/integrations', key: 'integrations'},
  {href: '/use-cases', key: 'useCases'},
  {href: '/compare', key: 'compare'},
] as const;

export function Header() {
  const t = useTranslations('nav');
  const common = useTranslations('common');
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  return (
    <header
      className="site-header"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          close();
          toggleRef.current?.focus();
        }
      }}
    >
      <div className="header-inner container">
        <Link href="/" aria-label={common('backHome')} onClick={close}>
          <Brand />
        </Link>
        <nav className="desktop-nav" aria-label={t('openMenu')}>
          {links.map(({href, key}) => (
            <Link
              key={href}
              href={href}
              className={pathname.startsWith(href) ? 'active' : ''}
              aria-current={pathname.startsWith(href) ? 'page' : undefined}
            >
              {t(key)}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <div className="desktop-preferences">
            <LanguageSwitcher />
            <span className="control-divider" />
          </div>
          <ThemeToggle />
          <Link href="/get-started" className="button button-small header-cta">
            {t('getStarted')}
            <ArrowUpRight size={15} />
          </Link>
          <button
            ref={toggleRef}
            type="button"
            className="icon-button menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={t(open ? 'closeMenu' : 'openMenu')}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
      <div id="mobile-navigation" className="mobile-navigation" hidden={!open}>
        <nav className="container" aria-label={t('openMenu')}>
          {links.map(({href, key}) => (
            <Link
              key={href}
              href={href}
              onClick={close}
              aria-current={pathname.startsWith(href) ? 'page' : undefined}
            >
              {t(key)}
              <ArrowUpRight size={16} />
            </Link>
          ))}
          <div className="mobile-menu-bottom">
            <LanguageSwitcher onChange={close} />
            <Link
              href="/get-started"
              className="button button-small"
              onClick={close}
            >
              {t('getStarted')}
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
