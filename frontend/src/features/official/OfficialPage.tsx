import { useDeferredValue, useState } from 'react';
import { Link } from 'react-router';

import { searchSites } from '@/features/official/findSites';
import { OFFICIAL_SITES, SITE_GROUPS, type OfficialSite } from '@/features/official/officialSites';
import { SiteCard } from '@/features/official/SiteCard';
import { findLinks } from '@/features/scanner/findLinks';
import { useLocale } from '@/lib/i18n/useLocale';

/** The real domains of the names that scams borrow. The search runs in the browser and sends nothing. */
export function OfficialPage() {
  const { t } = useLocale();
  const [query, setQuery] = useState('');
  const wanted = useDeferredValue(query.trim());
  const isLink = findLinks(wanted).length > 0;
  const found = wanted === '' || isLink ? [] : searchSites(wanted);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <header className="page-intro space-y-4">
        <h1 className="display-title text-content-primary text-4xl sm:text-5xl">{t('official.title')}</h1>
        <p className="body-secondary text-base leading-7">{t('official.intro')}</p>
      </header>

      <div>
        <label htmlFor="official-search" className="ui-label">
          {t('official.search')}
        </label>
        <input
          id="official-search"
          type="search"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('official.placeholder')}
          className="ui-input mt-2 min-h-12 px-4 text-base"
        />
        <p role="status" className="body-secondary mt-2 text-sm leading-6">
          {wanted === ''
            ? t('official.count', { count: OFFICIAL_SITES.length })
            : isLink
              ? t('official.isLink')
              : found.length > 0
                ? t('official.found', { count: found.length })
                : t('official.none')}{' '}
          {isLink || (wanted !== '' && found.length === 0) ? (
            <Link to="/" className="text-accent-strong font-bold underline underline-offset-4">
              {t('official.toScanner')}
            </Link>
          ) : null}
        </p>
      </div>

      {wanted === '' ? (
        <div className="space-y-3">
          {SITE_GROUPS.map((group) => (
            <details key={group} className="surface-panel">
              <summary className="chevron text-content-primary cursor-pointer p-5 text-base font-bold">
                {t(`official.group.${group}`)}
              </summary>
              <div className="px-4 pb-4 sm:px-5 sm:pb-5">
                <SiteList sites={OFFICIAL_SITES.filter((site) => site.group === group)} />
              </div>
            </details>
          ))}
        </div>
      ) : (
        <SiteList sites={found} />
      )}

      <p className="body-secondary text-sm leading-6">{t('official.note')}</p>
      <p className="body-secondary text-sm leading-6">{t('hotline.note')}</p>
    </div>
  );
}

function SiteList({ sites }: { readonly sites: readonly OfficialSite[] }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {sites.map((site) => (
        <li key={site.id} className="min-w-0">
          <SiteCard site={site} />
        </li>
      ))}
    </ul>
  );
}
