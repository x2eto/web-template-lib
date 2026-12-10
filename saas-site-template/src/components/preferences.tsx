'use client';

import {useState, useSyncExternalStore} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {useTheme} from 'next-themes';
import {Languages, Moon, Sun} from 'lucide-react';
import {getPathname, usePathname} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';

const subscribe = () => () => {};

export function ThemeToggle() {
  const t = useTranslations('common');
  const {resolvedTheme, setTheme} = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const dark = mounted && resolvedTheme === 'dark';

  return (
    <button
      type="button"
      className="nav-round inline-flex size-9 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink"
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      disabled={!mounted}
      aria-label={t(dark ? 'lightTheme' : 'darkTheme')}
      title={t(dark ? 'lightTheme' : 'darkTheme')}
    >
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}

export function LanguageSwitcher() {
  const t = useTranslations('common');
  const locale = useLocale();
  const pathname = usePathname();
  const [pending, setPending] = useState(false);

  function changeLanguage(nextLocale: Locale) {
    const {search, hash} = window.location;
    setPending(true);
    // A document navigation lets the proxy normalize the prefix and persist the locale together.
    window.location.assign(
      getPathname({
        href: `${pathname}${search}${hash}`,
        locale: nextLocale,
        forcePrefix: true,
      }),
    );
  }

  return (
    <label className="nav-round relative inline-flex size-9 items-center justify-center gap-1 rounded-full border border-line text-ink transition-colors hover:border-ink">
      <Languages size={16} aria-hidden="true" />
      <span className="sr-only">{t('switchLanguage')}</span>
      <select
        className="absolute inset-0 cursor-pointer opacity-0"
        value={locale}
        onChange={(event) => changeLanguage(event.target.value as Locale)}
        disabled={pending}
        aria-label={t('switchLanguage')}
      >
        <option value="en">English</option>
        <option value="zh">中文</option>
      </select>
    </label>
  );
}
