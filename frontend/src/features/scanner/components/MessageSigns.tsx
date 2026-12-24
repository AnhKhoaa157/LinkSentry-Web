import type { ReactNode } from 'react';

import type { MessageSign, SignQuotes } from '@/features/scanner/messageSigns';
import { useLocale } from '@/lib/i18n/useLocale';

interface Props {
  readonly signs: readonly MessageSign[];
  /** The words of the message behind each sign. The extension only passes the signs on. */
  readonly quotes?: SignQuotes;
  /** Leads to the help page: a route on the website, a new tab from the extension. */
  readonly helpLink: ReactNode;
  /** Leads to the questions before a payment, shown when the message asks for money. */
  readonly payLink: ReactNode;
  /** A way to read about the scam a sign belongs to. Only the website has that page. */
  readonly storyLink?: (sign: MessageSign, name: string) => ReactNode;
}

/**
 * What stands out in a pasted message besides its links. It says nothing when there is nothing to
 * say: "no signs" would read as proof that the message is genuine.
 */
export function MessageSigns({ signs, quotes = {}, helpLink, payLink, storyLink }: Props) {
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
                {t(`scanner.signs.${sign}.advice`)} {storyLink?.(sign, t(`scanner.signs.${sign}.what`))}
                {quotes[sign] === undefined ? null : (
                  <q className="body-muted mt-0.5 block text-xs leading-5 wrap-anywhere italic">
                    {quotes[sign].before === '' ? null : `${quotes[sign].before} `}
                    <strong className="text-content-primary">{quotes[sign].words}</strong>
                    {quotes[sign].after === '' ? null : ` ${quotes[sign].after}`}
                  </q>
                )}
              </li>
            ))}
          </ul>
          <div className="text-accent-strong mt-3 flex flex-col items-start gap-2 text-sm font-bold *:text-left *:underline *:underline-offset-4">
            {signs.includes('pay') ? payLink : null}
            {helpLink}
          </div>
          <p className="body-muted mt-3 text-xs leading-5">{t('scanner.signs.note')}</p>
        </div>
      ) : null}
    </div>
  );
}
