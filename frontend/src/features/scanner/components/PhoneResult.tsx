import { Link } from 'react-router';

import { hotlineOwner } from '@/features/official/hotlines';
import { useCountryName } from '@/features/scanner/components/useCountryName';
import { isPrivateNumber, type PhoneNumber } from '@/features/scanner/phoneNumber';
import { useLocale } from '@/lib/i18n/useLocale';

/** What a phone number itself tells, and what to do. Never a verdict on who is calling. */
export function PhoneResult({ phone }: { readonly phone: PhoneNumber }) {
  const { t } = useLocale();
  const country = useCountryName()(phone);
  const owner = hotlineOwner(phone.number)?.name;

  return (
    <section aria-labelledby="phone-heading" className="surface-inset mt-5 p-4 sm:p-5">
      <h3 id="phone-heading" className="text-content-primary font-mono text-lg font-bold wrap-anywhere">
        {phone.number}
      </h3>
      {/* A short number such as EVN's 1558 looks like no Vietnamese number, yet its owner is known. */}
      {owner !== undefined && phone.kind === 'unknown' ? null : (
        <p className="text-content-primary mt-2 text-sm leading-6 font-bold">
          {country === undefined
            ? t(`scanner.phone.${phone.kind}.what`)
            : t('scanner.phone.foreignFrom', { country })}
        </p>
      )}
      <p className="body-secondary mt-1 text-sm leading-6">
        {owner === undefined ? t(`scanner.phone.${phone.kind}.advice`) : t('hotline.owner', { owner })}
      </p>
      {isPrivateNumber(phone) ? (
        <>
          <p className="mt-3 text-sm font-bold">
            <Link
              to={phone.kind === 'account' ? '/pay' : '/help#typed'}
              className="underline underline-offset-4"
            >
              {t(phone.kind === 'account' ? 'pay.link' : 'help.link')}
            </Link>
          </p>
          <p className="body-muted mt-3 text-xs leading-5">{t('scanner.phone.privateNote')}</p>
        </>
      ) : (
        <>
          <a
            href={`https://www.google.com/search?q=${encodeURIComponent(`"${phone.number}" lừa đảo`)}`}
            target="_blank"
            rel="noreferrer"
            className="ui-button ui-button-secondary mt-4"
          >
            {t('scanner.phone.search')}
          </a>
          <p className="mt-3 text-sm font-bold">
            <Link to="/call" className="underline underline-offset-4">
              {t('call.link')}
            </Link>
          </p>
          <p className="body-muted mt-3 text-xs leading-5">{t('scanner.phone.note')}</p>
        </>
      )}
    </section>
  );
}
