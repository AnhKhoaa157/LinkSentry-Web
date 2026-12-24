import { NavLink, useLocation } from 'react-router';

import { Brand } from '@/components/layout/Brand';
import { NavIcon, type IconName } from '@/components/layout/NavIcon';
import { ServerWakeNotice } from '@/components/layout/ServerWakeNotice';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { ThemeSwitcher } from '@/components/ui/ThemeSwitcher';
import { LicenseBadge } from '@/features/license/components/LicenseBadge';
import { useLicense } from '@/features/license/context/useLicense';
import { useLocale } from '@/lib/i18n/useLocale';
import { cn } from '@/lib/utils/cn';

interface NavigationItem {
  readonly to: string;
  readonly label: string;
  /** Only pages with an icon are in the menu of a phone. The footer has the rest. */
  readonly icon?: IconName;
}

/** The other pages are only for reading, where the notice would cover the text for nothing. */
const NEEDS_SERVER = /^\/(?:$|scans\/|history|license)/;

/** Wordmark and primary navigation, which a phone shows along the bottom of the screen. */
export function SiteHeader() {
  const { t } = useLocale();
  const { isLicensed } = useLicense();
  const { pathname } = useLocation();
  const navigation: readonly NavigationItem[] = [
    { to: '/', label: t('nav.home'), icon: '/' },
    ...(isLicensed ? [{ to: '/history', label: t('nav.history'), icon: '/history' } as const] : []),
    { to: '/official', label: t('nav.official'), icon: '/official' },
    { to: '/scams', label: t('nav.scams'), icon: '/scams' },
    { to: '/help', label: t('nav.help'), icon: '/help' },
    // Five tabs are the most that a small phone has room for.
    { to: '/quiz', label: t('nav.quiz'), ...(isLicensed ? {} : { icon: '/quiz' }) },
    { to: '/methodology', label: t('nav.methodology') },
  ];

  return (
    <header className="site-header sticky top-0 z-10 border-b backdrop-blur-xl">
      <div className="site-header__inner page-container">
        <Brand />

        <nav aria-label={t('nav.main')} className="site-header__navigation">
          <ul className="site-navigation">
            {navigation.map((item) => (
              <li key={item.to} className={item.icon ? undefined : 'site-navigation__wide'}>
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
                  {item.icon ? <NavIcon name={item.icon} /> : null}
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

      {NEEDS_SERVER.test(pathname) ? <ServerWakeNotice /> : null}
    </header>
  );
}
