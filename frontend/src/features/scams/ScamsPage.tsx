import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';

import { ReadAloud } from '@/components/ui/ReadAloud';
import { ShareLink } from '@/components/ui/ShareLink';
import { findScams } from '@/features/scams/findScams';
import { SCAM_GROUPS } from '@/features/scams/scamTypes';
import { useLocale } from '@/lib/i18n/useLocale';

/** The usual scams: how each one goes, what gives it away, and a made-up message to try. */
export function ScamsPage() {
  const { locale, t } = useLocale();
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<'all' | (typeof SCAM_GROUPS)[number]>('all');
  const found = findScams(query, locale).filter((scam) => group === 'all' || scam.group === group);
  const { hash } = useLocation();

  // A link from a pasted message names one story: it opens, at the top of the screen.
  useEffect(() => {
    const story = hash === '' ? null : document.getElementById(hash.slice(1));
    if (story instanceof HTMLDetailsElement) {
      story.open = true;
      story.scrollIntoView();
      story.querySelector('summary')?.focus({ preventScroll: true });
    }
  }, [hash]);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-10">
      <header className="page-intro space-y-4">
        <h1 className="display-title text-content-primary text-4xl sm:text-5xl">{t('scams.title')}</h1>
        <p className="body-secondary text-base leading-7">{t('scams.intro')}</p>
      </header>

      <div>
        <label htmlFor="scam-search" className="ui-label">
          {t('scams.search')}
        </label>
        <input
          id="scam-search"
          type="search"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            // A search is over every story, whichever group was open.
            setGroup('all');
          }}
          placeholder={t('scams.placeholder')}
          className="ui-input mt-2 min-h-12 px-4 text-base"
        />
        <div role="group" aria-label={t('scams.group')} className="mt-4 flex flex-wrap gap-2">
          {(['all', ...SCAM_GROUPS] as const).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={group === name}
              onClick={() => {
                setGroup(name);
                setQuery('');
              }}
              className={`ui-button ${group === name ? 'ui-button-primary' : 'ui-button-secondary'}`}
            >
              {t(`scams.group.${name}`)}
            </button>
          ))}
        </div>
        <p role="status" className="body-secondary mt-2 text-sm leading-6">
          {found.length > 0 ? t('scams.count', { count: found.length }) : t('scams.none')}
        </p>
      </div>

      <div className="space-y-3">
        {found.map(({ id, sample, copy }) => {
          const { title, story, signs, advice } = copy[locale];
          return (
            <details key={id} id={id} className="surface-panel scroll-mt-4">
              <summary className="cursor-pointer rounded-[inherit] p-5 -outline-offset-4 sm:p-6">
                <div className="chevron">
                  <h2 className="text-content-primary text-lg font-bold tracking-tight">{title}</h2>
                </div>
                <p className="body-secondary mt-1 text-base leading-7">{story}</p>
              </summary>
              <div className="space-y-4 px-5 pb-5 sm:px-6 sm:pb-6">
                <h3 className="text-content-primary text-sm font-bold">{t('scams.signs')}</h3>
                <ul className="body-secondary list-disc space-y-1 pl-5 text-base leading-7">
                  {signs.map((sign) => (
                    <li key={sign}>{sign}</li>
                  ))}
                </ul>
                <p className="text-content-primary text-base leading-7">
                  <strong>{t('scams.advice')}</strong> {advice}
                </p>
                <div className="flex flex-wrap items-start gap-3">
                  <ReadAloud title={title} lines={[story, t('scams.signs'), ...signs, advice]} />
                  <ShareLink path={`/scams#${id}`} title={title} />
                </div>
                <figure className="surface-inset p-4">
                  <figcaption className="text-content-primary text-sm font-bold">
                    {t('scams.sample')}
                  </figcaption>
                  <blockquote lang="vi" className="body-secondary mt-2 text-sm leading-6 wrap-anywhere">
                    {sample}
                  </blockquote>
                  <Link
                    to="/"
                    state={{ sample }}
                    aria-label={t('scams.tryNamed', { title })}
                    className="ui-button ui-button-secondary mt-4"
                  >
                    {t('scams.try')}
                  </Link>
                </figure>
              </div>
            </details>
          );
        })}
      </div>

      <p className="body-secondary text-base leading-7">
        <Link to="/help" className="text-accent-strong font-bold underline underline-offset-4">
          {t('help.link')}
        </Link>
        <br />
        <Link to="/tips" className="text-accent-strong font-bold underline underline-offset-4">
          {t('tips.link')}
        </Link>
      </p>
    </div>
  );
}
