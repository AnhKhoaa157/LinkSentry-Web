import { hotlineOwner } from '@/features/official/hotlines';
import { useCountryName } from '@/features/scanner/components/useCountryName';
import { isPrivateNumber, type PhoneNumber } from '@/features/scanner/phoneNumber';
import { useLocale } from '@/lib/i18n/useLocale';

/** The numbers in a message that are foreign or cost extra to call. */
export function MessagePhones({ phones }: { readonly phones: readonly PhoneNumber[] }) {
  const { t } = useLocale();
  const countryOf = useCountryName();

  return phones.length > 0 ? (
    <div role="status" className="surface-inset my-5 p-4">
      <p className="text-content-primary text-sm font-bold">
        {t(phones.some(isPrivateNumber) ? 'scanner.phone.selected' : 'scanner.phone.inMessage')}
      </p>
      <ul className="body-secondary mt-2 list-disc space-y-2 pl-5 text-sm leading-6">
        {phones.map((phone) => {
          const country = countryOf(phone);
          const owner = hotlineOwner(phone.number)?.name;
          return (
            <li key={phone.number}>
              <strong className="text-content-primary font-mono">{phone.number}</strong>{' '}
              {country === undefined
                ? t(`scanner.phone.${phone.kind}.what`)
                : t('scanner.phone.foreignFrom', { country })}{' '}
              {owner === undefined ? t(`scanner.phone.${phone.kind}.advice`) : t('hotline.owner', { owner })}
            </li>
          );
        })}
      </ul>
    </div>
  ) : null;
}
