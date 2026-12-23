import { Link } from 'react-router';

import { namedSites } from '@/features/official/findSites';
import { SiteCard } from '@/features/official/SiteCard';
import { useLocale } from '@/lib/i18n/useLocale';

/** For someone who typed only a name into the scanner, as they would into a search engine. */
export function OfficialHint({ text }: { readonly text: string }) {
  const { t } = useLocale();
  const sites = namedSites(text);

  return sites.length > 0 ? (
    <div role="status" className="mt-4 space-y-3">
      <p className="text-content-primary text-sm font-bold">{t('official.hint')}</p>
      {sites.map((site) => (
        <SiteCard key={site.id} site={site} />
      ))}
      <Link
        to="/official"
        className="text-accent-strong inline-flex py-0.5 text-sm font-bold underline underline-offset-4"
      >
        {t('official.all')}
      </Link>
    </div>
  ) : null;
}
