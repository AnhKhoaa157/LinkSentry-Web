import type { Locale } from '@/lib/i18n/locale';
import type { Translate } from '@/lib/i18n/LocaleContext';

export function formatExpiry(value: string | null, locale: Locale, t: Translate): string {
  return value === null
    ? t('common.noExpiry')
    : t('admin.management.expires', { date: formatDate(value, locale) });
}

export function formatDate(value: string, locale: Locale): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return locale === 'vi' ? 'Không có ngày' : 'Date unavailable';
  }
  return new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}
