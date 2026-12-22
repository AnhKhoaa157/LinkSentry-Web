import { Link } from 'react-router';

import type { MessageSign } from '@/features/scanner/messageSigns';
import { useLocale } from '@/lib/i18n/useLocale';

/**
 * What stands out in a pasted message besides its links. It says nothing when there is nothing to
 * say: "no signs" would read as proof that the message is genuine.
 */
export function MessageSigns({ signs }: { readonly signs: readonly MessageSign[] }) {
  const { t } = useLocale();

  return (
    <div role="status">
      {signs.length > 0 ? (
        <div className="surface-inset my-5 p-4">
          <p className="text-content-primary text-sm font-bold">{t('scanner.signs.heading')}</p>
          <ul className="body-secondary mt-2 list-disc space-y-2 pl-5 text-sm leading-6">
            {signs.map((sign) => (
              <li key={sign}>
                <strong className="text-content-primary">{t(`scanner.signs.${sign}.what`)}</strong>{' '}
                {t(`scanner.signs.${sign}.advice`)}
              </li>
            ))}
          </ul>
          <Link
            to="/help"
            className="text-accent-strong mt-3 inline-flex text-sm font-bold underline underline-offset-4"
          >
            {t('help.link')}
          </Link>
          <p className="body-muted mt-3 text-xs leading-5">{t('scanner.signs.note')}</p>
        </div>
      ) : null}
    </div>
  );
}
