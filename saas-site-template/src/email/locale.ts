import {localeCookieName, type Locale} from '../i18n/routing';

export function resolveEmailLocale(request?: Request): Locale {
  const cookie = request?.headers.get('cookie') ?? '';
  const saved = cookie.match(
    new RegExp(`(?:^|;\\s*)${localeCookieName}=([^;]+)`),
  )?.[1];
  if (saved === 'zh' || saved === 'en') return saved;

  const accepted = request?.headers.get('accept-language') ?? '';
  return accepted.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}
