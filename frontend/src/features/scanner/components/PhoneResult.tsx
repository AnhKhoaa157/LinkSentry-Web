import type { PhoneNumber } from '@/features/scanner/phoneNumber';
import { useLocale } from '@/lib/i18n/useLocale';

/** What a phone number itself tells, and what to do. Never a verdict on who is calling. */
export function PhoneResult({ phone }: { readonly phone: PhoneNumber }) {
  const { locale, t } = useLocale();
  const country =
    phone.region === undefined
      ? undefined
      : new Intl.DisplayNames([locale], { type: 'region' }).of(phone.region);

  return (
    <section aria-labelledby="phone-heading" className="surface-inset mt-5 p-4 sm:p-5">
      <h3 id="phone-heading" className="text-content-primary font-mono text-lg font-bold wrap-anywhere">
        {phone.number}
      </h3>
      <p className="text-content-primary mt-2 text-sm leading-6 font-bold">
        {country === undefined
          ? t(`scanner.phone.${phone.kind}.what`)
          : t('scanner.phone.foreignFrom', { country })}
      </p>
      <p className="body-secondary mt-1 text-sm leading-6">{t(`scanner.phone.${phone.kind}.advice`)}</p>
      <a
        href={`https://www.google.com/search?q=${encodeURIComponent(`"${phone.number}" lừa đảo`)}`}
        target="_blank"
        rel="noreferrer"
        className="ui-button ui-button-secondary mt-4"
      >
        {t('scanner.phone.search')}
      </a>
      <p className="body-muted mt-3 text-xs leading-5">{t('scanner.phone.note')}</p>
    </section>
  );
}
