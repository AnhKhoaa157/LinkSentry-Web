import { NavLink } from 'react-router';

import { Brand } from '@/components/layout/Brand';
import { ServerWakeNotice } from '@/components/layout/ServerWakeNotice';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { ThemeSwitcher } from '@/components/ui/ThemeSwitcher';
import { LicenseBadge } from '@/features/license/components/LicenseBadge';
import { useLicense } from '@/features/license/context/useLicense';
import { useLocale } from '@/lib/i18n/useLocale';
import { cn } from '@/lib/utils/cn';

/** Wordmark and primary navigation. */
export function SiteHeader() {
  const { t } = useLocale();
  const { isLicensed } = useLicense();
  const navigation: readonly { to: string; label: string; isWideOnly?: boolean }[] = [
    { to: '/', label: t('nav.home') },
    ...(isLicensed ? [{ to: '/history', label: t('nav.history') }] : []),
    { to: '/help', label: t('nav.help') },
    // A phone has no room for every page. The footer has the rest, and the badge opens the licence.
    { to: '/scams', label: t('nav.scams'), isWideOnly: isLicensed },
    { to: '/quiz', label: t('nav.quiz') },
    { to: '/methodology', label: t('nav.methodology'), isWideOnly: true },
    { to: '/license', label: t('nav.license'), isWideOnly: true },
  ];

  return (
    <header className="site-header sticky top-0 z-10 border-b backdrop-blur-xl">
      <div className="site-header__inner page-container">
        <Brand />

        <nav aria-label={t('nav.main')} className="site-header__navigation">
          <ul className="site-navigation">
            {navigation.map((item) => (
              <li
                key={item.to}
                className={cn(
                  item.isWideOnly && 'site-navigation__wide',
                  item.to === '/scams' && 'site-navigation__scams',
                )}
              >
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'site-navigation__link rounded-full px-3.5 py-2 text-sm transition-colors',
                      isActive
                        ? 'bg-accent-soft text-content-primary font-bold'
                        : 'text-content-secondary hover:bg-surface-inset hover:text-content-primary',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-header__controls">
          <span className="site-header__license">
            <LicenseBadge />
          </span>
          <ThemeSwitcher />
          <LanguageSwitcher />
        </div>
      </div>

      <ServerWakeNotice />
    </header>
  );
}
