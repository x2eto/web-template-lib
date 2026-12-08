'use client';

import {useState, useSyncExternalStore} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {useTheme} from 'next-themes';
import {Languages, Moon, Sun} from 'lucide-react';
import {getPathname, usePathname} from '@/i18n/navigation';
import type {Locale} from '@/content/types';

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
      className="icon-button theme-toggle"
      type="button"
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      disabled={!mounted}
      aria-label={t(dark ? 'lightTheme' : 'darkTheme')}
      title={t(dark ? 'lightTheme' : 'darkTheme')}
    >
      {dark ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}

export function LanguageSwitcher({onChange}: {onChange?: () => void}) {
  const t = useTranslations('common');
  const locale = useLocale();
  const pathname = usePathname();
  const [pending, setPending] = useState(false);

  function changeLanguage(nextLocale: Locale) {
    const {search, hash} = window.location;
    setPending(true);
    onChange?.();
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
    <label className="language-control">
      <Languages size={16} aria-hidden="true" />
      <span className="sr-only">{t('language')}</span>
      <select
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
