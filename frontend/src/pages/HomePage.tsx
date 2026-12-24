import { Link } from 'react-router';

import { RecentChecks } from '@/features/recent/RecentChecks';
import { useLicense } from '@/features/license/context/useLicense';
import { HealthStatus } from '@/features/health/components/HealthStatus';
import { Scanner } from '@/features/scanner/components/Scanner';
import type { TranslationKey } from '@/lib/i18n/translations';
import { useLocale } from '@/lib/i18n/useLocale';
import { InstallCard } from '@/pwa/InstallCard';

const boundaryKeys = [
  ['home.boundary.1.title', 'home.boundary.1.body'],
  ['home.boundary.2.title', 'home.boundary.2.body'],
  ['home.boundary.3.title', 'home.boundary.3.body'],
] as const satisfies ReadonlyArray<readonly [TranslationKey, TranslationKey]>;

const shortcuts = [
  ['/help', 'home.helpTitle', 'home.helpDescription'],
  ['/call', 'call.title', 'home.callDescription'],
  ['/pay', 'pay.title', 'home.payDescription'],
  ['/official', 'home.officialTitle', 'home.officialDescription'],
  ['/scams', 'home.scamsTitle', 'home.scamsDescription'],
  ['/prepare', 'prepare.title', 'home.prepareDescription'],
  ['/quiz', 'home.quizTitle', 'home.quizDescription'],
] as const satisfies ReadonlyArray<readonly [string, TranslationKey, TranslationKey]>;

/** Landing page: the scanner first, then help, the quiz, how it works and whether the server answers. */
export function HomePage() {
  const { t } = useLocale();
  const { isLicensed } = useLicense();

  return (
    <div className="home-page">
      <div className="home-start">
        <div className="home-hero">
          <h1 className="display-title text-content-primary">{t('home.title')}</h1>
          <p className="body-secondary mx-auto mt-3 max-w-xl text-sm leading-6 sm:mt-4 sm:text-lg sm:leading-7">
            {t('home.description')}
          </p>
        </div>

        <Scanner />
        {isLicensed ? null : <RecentChecks />}
      </div>

      <div className="grid gap-3 md:grid-cols-2 md:gap-4">
        {shortcuts.map(([path, titleKey, bodyKey]) => (
          <section
            key={path}
            className="surface-panel home-shortcut relative p-4 sm:p-6 md:last:odd:col-span-2"
          >
            <h2 className="text-content-primary text-base font-bold tracking-tight">
              {/* The link covers the whole card. */}
              <Link
                to={path}
                className="flex items-center justify-between gap-3 after:absolute after:inset-0"
              >
                {t(titleKey)}
                <span aria-hidden="true" className="text-accent-strong">
                  →
                </span>
              </Link>
            </h2>
            <p className="body-secondary mt-1 text-sm leading-6">{t(bodyKey)}</p>
          </section>
        ))}
        <InstallCard />
      </div>

      <section aria-labelledby="boundary-heading" className="space-y-5">
        <h2 id="boundary-heading" className="section-title text-content-primary">
          {t('home.boundaryHeading')}
        </h2>
        <ul className="grid gap-5 md:grid-cols-3 md:gap-8">
          {boundaryKeys.map(([titleKey, bodyKey]) => (
            <li key={titleKey} className="border-accent border-l-3 pl-4">
              <h3 className="text-content-primary text-base font-bold">{t(titleKey)}</h3>
              <p className="body-secondary mt-1 text-sm leading-6">{t(bodyKey)}</p>
            </li>
          ))}
        </ul>
        <Link
          to="/methodology"
          className="text-accent-strong inline-flex items-center gap-2 py-0.5 text-sm font-bold underline underline-offset-4"
        >
          {t('home.methodologyLink')}
          <span aria-hidden="true">→</span>
        </Link>
      </section>

      <HealthStatus />
    </div>
  );
}
