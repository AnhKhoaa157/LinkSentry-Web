import type { PhoneNumber } from '@/features/scanner/phoneNumber';
import { useLocale } from '@/lib/i18n/useLocale';

/** Names the country of a foreign number in the chosen language, when only one country has its code. */
export function useCountryName(): (phone: PhoneNumber) => string | undefined {
  const { locale } = useLocale();
  return ({ region }) =>
    region === undefined ? undefined : new Intl.DisplayNames([locale], { type: 'region' }).of(region);
}
