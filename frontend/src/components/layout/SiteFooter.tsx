import { Link } from 'react-router';

import { Brand } from '@/components/layout/Brand';
import { useLocale } from '@/lib/i18n/useLocale';

const pages = [
  ['/official', 'nav.official'],
  ['/scams', 'nav.scams'],
  ['/call', 'nav.call'],
  ['/pay', 'nav.pay'],
  ['/prepare', 'nav.prepare'],
  ['/quiz', 'nav.quiz'],
  ['/methodology', 'nav.methodology'],
  ['/license', 'nav.license'],
  ['/admin', 'nav.admin'],
] as const;

/** What the product does not do, and the pages that few visitors need. */
export function SiteFooter() {
  const { t } = useLocale();

  return (
    <footer className="site-footer border-border-default mt-auto border-t">
      <div className="page-container grid gap-5 py-7 text-sm lg:grid-cols-[auto_minmax(14rem,1fr)_minmax(0,auto)] lg:items-center lg:gap-7">
        <Brand />
        <p className="body-muted max-w-2xl leading-6">{t('footer.description')}</p>
        {/* On a page too short to scroll, the chat button would stand on the last link. */}
        <nav aria-label={t('nav.more')} className="mr-10 lg:mr-8">
          <ul className="flex flex-wrap gap-x-5">
            {pages.map(([to, label]) => (
              <li key={to}>
                <Link
                  to={to}
                  className="text-content-secondary hover:text-content-primary inline-flex min-h-11 items-center underline underline-offset-4"
                >
                  {t(label)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
