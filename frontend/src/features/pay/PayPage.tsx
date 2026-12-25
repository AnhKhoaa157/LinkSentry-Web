import { useState } from 'react';
import { Link } from 'react-router';

import { ReadAloud } from '@/components/ui/ReadAloud';
import { ShareLink } from '@/components/ui/ShareLink';
import { CallFamily } from '@/features/family/CallFamily';
import { PAY_QUESTIONS } from '@/features/pay/questions';
import { useLocale } from '@/lib/i18n/useLocale';

/**
 * Questions to ask oneself before sending money, with what to do about each one that is true. The ticks
 * stay in this page, and none of them, or all, is a verdict on who gets the money.
 */
export function PayPage() {
  const { locale, t } = useLocale();
  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set());

  function toggle(id: string) {
    const next = new Set(ticked);
    if (!next.delete(id)) {
      next.add(id);
    }
    setTicked(next);
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <header className="page-intro space-y-4">
        <h1 className="display-title text-content-primary text-4xl sm:text-5xl">{t('pay.title')}</h1>
        <p className="body-secondary text-base leading-7">{t('pay.intro')}</p>
        <ReadAloud
          title={t('pay.title')}
          lines={[t('pay.question'), ...PAY_QUESTIONS.map(({ copy }) => copy[locale].text)]}
        />
      </header>

      <fieldset>
        <legend className="ui-label">{t('pay.question')}</legend>
        <ul className="mt-3 space-y-2.5">
          {PAY_QUESTIONS.map(({ id, more, copy }) => {
            const { text, advice } = copy[locale];
            return (
              <li key={id} className="surface-panel">
                <label className="text-content-primary flex cursor-pointer items-start gap-3 p-4 text-base leading-7 sm:px-5">
                  <input
                    type="checkbox"
                    checked={ticked.has(id)}
                    onChange={() => toggle(id)}
                    className="accent-accent mt-1 size-5 shrink-0"
                  />
                  {text}
                </label>
                <div role="status">
                  {ticked.has(id) ? (
                    <p className="body-secondary px-4 pb-4 pl-12 text-base leading-7 sm:px-5 sm:pl-13">
                      <strong className="text-content-primary">{t('pay.todo')}</strong> {advice}
                      {more === undefined ? null : (
                        <>
                          {' '}
                          <Link
                            to={more}
                            aria-label={t('pay.moreNamed', { text })}
                            className="text-accent-strong font-bold underline underline-offset-4"
                          >
                            {t('pay.more')}
                          </Link>
                        </>
                      )}
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      </fieldset>

      <section aria-labelledby="pay-result-heading" className="surface-panel p-5 sm:p-6">
        <h2 id="pay-result-heading" className="section-title text-content-primary">
          {ticked.size === 0 ? t('pay.none') : t('pay.some', { count: ticked.size })}
        </h2>
        <p className="body-secondary mt-3 text-base leading-7">
          {t(ticked.size === 0 ? 'pay.noneBody' : 'pay.someBody')}
        </p>
        <ul className="body-secondary mt-3 list-disc space-y-2 pl-5 text-base leading-7">
          <li>{t('pay.rule.1')}</li>
          <li>{t('pay.rule.2')}</li>
          <li>{t('pay.rule.3')}</li>
        </ul>
        <div className="mt-5 space-y-5">
          <CallFamily offersToSave />
          <ShareLink path="/pay" title={t('pay.title')} />
        </div>
      </section>

      <p className="text-base leading-7">
        <Link to="/help#paid" className="text-accent-strong font-bold underline underline-offset-4">
          {t('pay.already')}
        </Link>
      </p>
    </div>
  );
}
