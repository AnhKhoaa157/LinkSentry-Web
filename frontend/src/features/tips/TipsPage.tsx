import { Link } from 'react-router';

import { ReadAloud } from '@/components/ui/ReadAloud';
import { TIPS } from '@/features/tips/tips';
import { useLocale } from '@/lib/i18n/useLocale';

/** One A4 page in large print to put next to the phone, for someone who will not open a website. */
export function TipsPage() {
  const { locale, t } = useLocale();
  const { rules, ifItHappened, steps, numbers, police, bank, family } = TIPS[locale];

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <p className="body-secondary max-w-xl text-base leading-7">{t('tips.intro')}</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="ui-button ui-button-primary" onClick={() => window.print()}>
            {t('tips.print')}
          </button>
          <ReadAloud
            title={t('tips.title')}
            lines={[...rules.map((rule) => rule.join(' ')), ifItHappened, ...steps, police]}
          />
        </div>
      </div>

      <article className="tips-sheet surface-panel text-content-primary p-6 sm:p-10">
        <h1 className="text-3xl leading-tight font-bold sm:text-4xl">{t('tips.title')}</h1>
        <ol className="mt-6 list-decimal space-y-3 pl-8 text-xl leading-snug sm:text-2xl">
          {rules.map(([rule, reason]) => (
            <li key={rule}>
              <strong>{rule}</strong> {reason}
            </li>
          ))}
        </ol>

        <h2 className="mt-8 text-2xl font-bold sm:text-3xl">{ifItHappened}</h2>
        <ul className="mt-3 list-disc space-y-2 pl-8 text-xl leading-snug sm:text-2xl">
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>

        <h2 className="mt-8 text-2xl font-bold sm:text-3xl">{numbers}</h2>
        <ul className="mt-3 space-y-4 text-xl leading-snug sm:text-2xl">
          <li>{police}</li>
          {[bank, family].map((name) => (
            <li key={name} className="flex flex-wrap items-end gap-3">
              {name}
              <span
                aria-hidden="true"
                className="min-w-[min(10rem,100%)] flex-1 border-b-2 border-dotted border-current"
              />
            </li>
          ))}
        </ul>
      </article>

      <p className="text-base leading-7 print:hidden">
        <Link to="/help" className="text-accent-strong font-bold underline underline-offset-4">
          {t('help.link')}
        </Link>
      </p>
    </div>
  );
}
