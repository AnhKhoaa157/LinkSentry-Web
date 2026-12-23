import { Link } from 'react-router';

import { SCAM_TYPES } from '@/features/scams/scamTypes';
import { useLocale } from '@/lib/i18n/useLocale';

/** The usual scams: how each one goes, what gives it away, and a made-up message to try. */
export function ScamsPage() {
  const { locale, t } = useLocale();

  return (
    <div className="mx-auto w-full max-w-4xl space-y-10">
      <header className="page-intro space-y-4">
        <p className="eyebrow">{t('scams.eyebrow')}</p>
        <h1 className="display-title text-content-primary text-4xl sm:text-5xl">{t('scams.title')}</h1>
        <p className="body-secondary text-base leading-7">{t('scams.intro')}</p>
      </header>

      <nav aria-label={t('scams.choose')}>
        <ul className="flex flex-wrap gap-2">
          {SCAM_TYPES.map(({ id, copy }) => (
            <li key={id}>
              <a href={`#${id}`} className="ui-button ui-button-secondary">
                {copy[locale].title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {SCAM_TYPES.map(({ id, sample, copy }) => {
        const { title, story, signs, advice } = copy[locale];
        return (
          <section
            key={id}
            id={id}
            aria-labelledby={`${id}-heading`}
            className="surface-panel scroll-mt-36 space-y-4 p-5 sm:p-6"
          >
            <h2 id={`${id}-heading`} className="section-title text-content-primary">
              {title}
            </h2>
            <p className="body-secondary text-base leading-7">{story}</p>
            <h3 className="text-content-primary text-sm font-bold">{t('scams.signs')}</h3>
            <ul className="body-secondary list-disc space-y-1 pl-5 text-base leading-7">
              {signs.map((sign) => (
                <li key={sign}>{sign}</li>
              ))}
            </ul>
            <p className="text-content-primary text-base leading-7">
              <strong>{t('scams.advice')}</strong> {advice}
            </p>
            <figure className="surface-inset p-4">
              <figcaption className="text-content-primary text-sm font-bold">{t('scams.sample')}</figcaption>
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
          </section>
        );
      })}

      <p className="body-secondary text-base leading-7">
        <Link to="/help" className="text-accent-strong font-bold underline underline-offset-4">
          {t('help.link')}
        </Link>
      </p>
    </div>
  );
}
