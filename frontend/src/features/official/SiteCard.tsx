import { useState } from 'react';

import { LinkText } from '@/components/ui/LinkText';
import { dialLink, HOTLINES } from '@/features/official/hotlines';
import type { OfficialSite } from '@/features/official/officialSites';
import { useLocale } from '@/lib/i18n/useLocale';

/** One organisation and the domains it owns, as text to copy or to type. */
export function SiteCard({ site }: { readonly site: OfficialSite }) {
  const { t } = useLocale();
  const [status, setStatus] = useState<'copied' | 'copyFailed' | null>(null);
  const [main = '', ...others] = site.domains;
  const isGovernment = others.includes('gov.vn') || main === 'gov.vn';
  const hotline = HOTLINES.find(({ id }) => id === site.id);
  const alsoOwned = others.filter((domain) => domain !== 'gov.vn');

  async function copy() {
    try {
      await navigator.clipboard.writeText(main);
      setStatus('copied');
    } catch {
      setStatus('copyFailed');
    }
  }

  return (
    <div className="surface-inset flex h-full min-w-0 flex-wrap items-start justify-between gap-x-3 gap-y-2 p-4">
      <div className="min-w-0 flex-1 basis-44">
        <p className="body-secondary text-sm font-bold">{site.name}</p>
        <p className="text-content-primary mt-0.5 font-mono text-base font-bold wrap-anywhere">
          <LinkText>{main}</LinkText>
        </p>
        {isGovernment ? (
          <p className="body-muted mt-1 text-xs leading-5">{t('official.government')}</p>
        ) : null}
        {alsoOwned.length > 0 ? (
          <p className="body-muted mt-1 text-xs leading-5 wrap-anywhere">
            {t('official.also')} {alsoOwned.join(', ')}
          </p>
        ) : null}
        {hotline === undefined ? null : (
          <p className="body-secondary mt-1 text-sm leading-6">
            {t('hotline.label')}{' '}
            <a
              href={dialLink(hotline)}
              className="text-accent-strong inline-block py-0.5 font-bold whitespace-nowrap underline underline-offset-4"
            >
              {hotline.number}
            </a>
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => void copy()}
        aria-label={t('official.copyAria', { domain: main })}
        className="ui-button ui-button-quiet"
      >
        {t(status === null ? 'official.copy' : `official.${status}`)}
      </button>
      <span role="status" className="sr-only">
        {status === null ? '' : t(`official.${status}`)}
      </span>
    </div>
  );
}
