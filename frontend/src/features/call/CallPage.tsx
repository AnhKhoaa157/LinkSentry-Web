import { useState } from 'react';
import { Link } from 'react-router';

import { ReadAloud } from '@/components/ui/ReadAloud';
import { ShareLink } from '@/components/ui/ShareLink';
import { CALLERS } from '@/features/call/callers';
import { CallFamily } from '@/features/family/CallFamily';
import { BankPicker } from '@/features/help/BankHotline';
import { dialLink, HOTLINES } from '@/features/official/hotlines';
import { useLocale } from '@/lib/i18n/useLocale';

/**
 * For someone with a stranger on the line: what to say first, then how to check whoever the caller claims
 * to be. The choice stays in this page, and nothing here says who is really calling.
 */
export function CallPage() {
  const { locale, t } = useLocale();
  const [chosen, setChosen] = useState<string | null>(null);
  const rules = [t('call.rule.1'), t('call.rule.2'), t('call.rule.3')];

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <header className="page-intro space-y-4">
        <h1 className="display-title text-content-primary text-4xl sm:text-5xl">{t('call.title')}</h1>
        <p className="body-secondary text-base leading-7">{t('call.intro')}</p>
        <ReadAloud title={t('call.title')} lines={[t('call.sayTitle'), t('call.say'), ...rules]} />
      </header>

      <section aria-labelledby="call-say-heading" className="surface-panel p-5 sm:p-6">
        <h2 id="call-say-heading" className="section-title text-content-primary">
          {t('call.sayTitle')}
        </h2>
        <blockquote className="border-accent text-content-primary mt-4 border-l-3 pl-4 text-xl leading-8 font-bold sm:text-2xl sm:leading-9">
          {t('call.say')}
        </blockquote>
        <ul className="body-secondary mt-5 list-disc space-y-2 pl-5 text-base leading-7">
          {rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </section>

      <fieldset>
        <legend className="section-title text-content-primary">{t('call.question')}</legend>
        <ul className="mt-4 space-y-2.5">
          {CALLERS.map(({ id, more, hotlines, copy }) => {
            const { name, real, check } = copy[locale];
            const numbers = hotlines === 'banks' ? [] : HOTLINES.filter((one) => hotlines.includes(one.id));
            return (
              <li key={id} className="surface-panel">
                <label className="text-content-primary flex cursor-pointer items-start gap-3 p-4 text-base leading-7 sm:px-5">
                  <input
                    type="radio"
                    name="caller"
                    checked={chosen === id}
                    onChange={() => setChosen(id)}
                    className="accent-accent mt-1 size-5 shrink-0"
                  />
                  {name}
                </label>
                <div role="status">
                  {chosen === id ? (
                    <div className="body-secondary space-y-3 px-4 pb-4 text-base leading-7 sm:px-5 sm:pl-13">
                      <p>{real}</p>
                      <p>
                        <strong className="text-content-primary">{t('call.check')}</strong> {check}{' '}
                        <Link
                          to={more}
                          aria-label={t('pay.moreNamed', { text: name })}
                          className="text-accent-strong font-bold underline underline-offset-4"
                        >
                          {t('pay.more')}
                        </Link>
                      </p>
                      {hotlines === 'banks' ? <BankPicker /> : null}
                      {numbers.length === 0 ? null : (
                        <ul className="flex flex-wrap gap-2">
                          {numbers.map((hotline) => (
                            <li key={hotline.id}>
                              <a href={dialLink(hotline)} className="ui-button ui-button-secondary min-h-11">
                                {hotline.name}: {hotline.number}
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      </fieldset>

      <section aria-labelledby="call-after-heading" className="space-y-3">
        <h2 id="call-after-heading" className="section-title text-content-primary">
          {t('call.afterTitle')}
        </h2>
        <p className="body-secondary text-base leading-7">{t('call.after')}</p>
        <CallFamily offersToSave />
        <p className="text-base leading-7">
          <Link to="/help" className="text-accent-strong font-bold underline underline-offset-4">
            {t('call.already')}
          </Link>
        </p>
        <ShareLink path="/call" title={t('call.title')} />
      </section>
    </div>
  );
}
