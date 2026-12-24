import type { ReactNode } from 'react';

import { useLocale } from '@/lib/i18n/useLocale';

const QUESTIONS = ['scanner.unclear.ask', 'scanner.unclear.claim', 'scanner.unclear.hurry'] as const;

interface Props {
  /** The level that follows the title above it on the page. */
  readonly titleAs?: 'h2' | 'h3';
  /** Lead to other pages: a route on the website, a new tab from the extension. */
  readonly payLink: ReactNode;
  readonly scamsLink: ReactNode;
}

/**
 * For a message without a link in which nothing stood out. Many scams look like that, so it says that
 * this proves nothing, and gives the reader what to ask themselves instead.
 */
export function MessageQuestions({ titleAs: Title = 'h3', payLink, scamsLink }: Props) {
  const { t } = useLocale();

  return (
    <section aria-labelledby="unclear-heading" className="surface-inset mt-5 p-4 sm:p-5">
      <Title id="unclear-heading" className="text-content-primary text-base font-bold">
        {t('scanner.unclear.title')}
      </Title>
      <p className="body-secondary mt-1 text-sm leading-6">{t('scanner.unclear.intro')}</p>
      <ul className="body-secondary mt-3 list-disc space-y-2 pl-5 text-sm leading-6">
        {QUESTIONS.map((question) => (
          <li key={question}>
            <strong className="text-content-primary">{t(`${question}.what`)}</strong>{' '}
            {t(`${question}.advice`)}
          </li>
        ))}
      </ul>
      <div className="text-accent-strong mt-3 flex flex-col items-start gap-2 text-sm font-bold *:text-left *:underline *:underline-offset-4">
        {payLink}
        {scamsLink}
      </div>
      <p className="body-muted mt-3 text-xs leading-5">{t('scanner.unclear.private')}</p>
    </section>
  );
}
