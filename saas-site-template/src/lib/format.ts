import type {Locale} from '@/i18n/routing';

export function formatPrice(
  locale: Locale,
  amount: number,
  currency: string,
): string {
  return new Intl.NumberFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}
