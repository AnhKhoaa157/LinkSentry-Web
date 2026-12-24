import { useEffect } from 'react';
import { Link } from 'react-router';

import { Card } from '@/components/ui/Card';
import { ReadAloud } from '@/components/ui/ReadAloud';
import { ShareLink } from '@/components/ui/ShareLink';
import { BankHotline } from '@/features/help/BankHotline';
import { LossReport } from '@/features/help/LossReport';
import type { TranslationKey } from '@/lib/i18n/translations';
import { useLocale } from '@/lib/i18n/useLocale';

/** What happened, the ones where minutes count first, and what to do about it in that order. */
const SITUATIONS = [
  { id: 'paid', steps: ['help.paid.1', 'help.paid.2', 'help.paid.3', 'help.paid.4', 'help.paid.5'] },
  {
    id: 'installed',
    steps: [
      'help.installed.1',
      'help.installed.2',
      'help.installed.3',
      'help.installed.4',
      'help.installed.5',
    ],
  },
  { id: 'typed', steps: ['help.typed.1', 'help.typed.2', 'help.typed.3', 'help.typed.4'] },
  { id: 'sim', steps: ['help.sim.1', 'help.sim.2', 'help.sim.3', 'help.sim.4'] },
  {
    id: 'account',
    steps: ['help.account.1', 'help.account.2', 'help.account.3', 'help.account.4', 'help.account.5'],
  },
  { id: 'identity', steps: ['help.identity.1', 'help.identity.2', 'help.identity.3', 'help.identity.4'] },
  { id: 'opened', steps: ['help.opened.1', 'help.opened.2', 'help.opened.3'] },
] as const satisfies ReadonlyArray<{ id: string; steps: readonly TranslationKey[] }>;

const CONTACTS = ['help.contact.bank', 'help.contact.police', 'help.contact.156'] as const;

/**
 * What to do after the click: general advice that banks, the press and local authorities agree on.
 */
export function HelpPage() {
  const { t } = useLocale();

  // A shared address names one part, which is not on the page yet when the browser looks for it.
  useEffect(() => {
    const { hash } = window.location;
    if (hash !== '') {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    }
  }, []);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-10">
      <header className="page-intro space-y-4">
        <h1 className="display-title text-content-primary text-4xl sm:text-5xl">{t('help.title')}</h1>
        <p className="body-secondary text-base leading-7">{t('help.intro')}</p>
      </header>

      <nav aria-label={t('help.choose')}>
        <ul className="flex flex-wrap gap-2">
          {SITUATIONS.map(({ id }) => (
            <li key={id}>
              <a href={`#${id}`} className="ui-button ui-button-secondary">
                {t(`help.${id}.title`)}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <BankHotline />

      {SITUATIONS.map(({ id, steps }) => (
        <section
          key={id}
          id={id}
          aria-labelledby={`${id}-heading`}
          className="surface-panel scroll-mt-4 p-5 sm:p-6"
        >
          <h2 id={`${id}-heading`} className="section-title text-content-primary">
            {t(`help.${id}.title`)}
          </h2>
          <ol className="body-secondary mt-4 list-decimal space-y-3 pl-5 text-base leading-7">
            {steps.map((step) => (
              <li key={step}>{t(step)}</li>
            ))}
          </ol>
          {id === 'paid' ? <LossReport /> : null}
          <div className="mt-5 flex flex-wrap items-start gap-3">
            <ReadAloud title={t(`help.${id}.title`)} lines={steps.map((step) => t(step))} />
            <ShareLink path={`/help#${id}`} title={t(`help.${id}.title`)} />
          </div>
        </section>
      ))}

      <Card title={t('help.contactTitle')}>
        <ul className="body-secondary list-disc space-y-3 pl-5 text-base leading-7">
          {CONTACTS.map((key) => (
            <li key={key}>{t(key)}</li>
          ))}
        </ul>
        <p className="body-muted mt-5 text-sm leading-6">{t('help.note')}</p>
      </Card>

      <ul className="space-y-2 text-base leading-7">
        <li>
          <Link to="/prepare" className="text-accent-strong font-bold underline underline-offset-4">
            {t('prepare.link')}
          </Link>
        </li>
        <li>
          <Link to="/tips" className="text-accent-strong font-bold underline underline-offset-4">
            {t('tips.link')}
          </Link>
        </li>
      </ul>

      <Link to="/" className="ui-button ui-button-secondary">
        {t('common.backToScanner')}
      </Link>
    </div>
  );
}
