import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import { ReadAloud } from '@/components/ui/ReadAloud';
import { ShareLink } from '@/components/ui/ShareLink';
import { FamilyForm } from '@/features/family/FamilyForm';
import { readDone, writeDone } from '@/features/prepare/doneSteps';
import { STEP_GROUPS } from '@/features/prepare/steps';
import { useLocale } from '@/lib/i18n/useLocale';

const STEPS = STEP_GROUPS.flatMap(({ steps }) => steps);

/** What to set up on a phone before any scam comes. The ticks stay on the device, to go on another day. */
export function PreparePage() {
  const { locale, t } = useLocale();
  const [done, setDone] = useState(readDone);
  const count = STEPS.filter(({ id }) => done.has(id)).length;

  // A link from another page names one part, which is not on the page yet when the browser looks for it.
  useEffect(() => {
    const { hash } = window.location;
    if (hash !== '') {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    }
  }, []);

  function toggle(id: string) {
    const next = new Set(done);
    if (!next.delete(id)) {
      next.add(id);
    }
    setDone(next);
    writeDone(next);
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <header className="page-intro space-y-4">
        <h1 className="display-title text-content-primary text-4xl sm:text-5xl">{t('prepare.title')}</h1>
        <p className="body-secondary text-base leading-7">{t('prepare.intro')}</p>
        <ReadAloud
          title={t('prepare.title')}
          lines={STEPS.map(({ copy }) => `${copy[locale].text} ${copy[locale].how}`)}
        />
      </header>

      <p role="status" className="text-content-primary font-bold">
        {t('prepare.progress', { count, total: STEPS.length })}
      </p>

      {STEP_GROUPS.map(({ id: group, steps }) => (
        <fieldset key={group}>
          <legend className="section-title text-content-primary">{t(`prepare.${group}`)}</legend>
          <ul className="mt-3 space-y-2.5">
            {steps.map(({ id, more, copy }) => {
              const { text, how } = copy[locale];
              return (
                <li key={id} className="surface-panel">
                  <label className="text-content-primary flex cursor-pointer items-start gap-3 px-4 pt-4 text-base leading-7 font-bold sm:px-5">
                    <input
                      type="checkbox"
                      checked={done.has(id)}
                      onChange={() => toggle(id)}
                      aria-describedby={`prepare-${id}`}
                      className="accent-accent mt-1 size-5 shrink-0"
                    />
                    {text}
                  </label>
                  <p className="body-secondary px-4 pt-1 pb-4 pl-12 text-base leading-7 sm:px-5 sm:pl-13">
                    <span id={`prepare-${id}`}>{how}</span>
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
                </li>
              );
            })}
          </ul>
          {group === 'family' ? (
            <div className="mt-2.5">
              <FamilyForm />
            </div>
          ) : null}
        </fieldset>
      ))}

      <p className="body-secondary text-base leading-7">{t('prepare.note')}</p>
      <ShareLink path="/prepare" title={t('prepare.title')} />
    </div>
  );
}
