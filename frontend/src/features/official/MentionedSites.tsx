import type { ReactNode } from 'react';

import { mentionedSites } from '@/features/official/findSites';
import type { OfficialSite } from '@/features/official/officialSites';
import { SiteCard } from '@/features/official/SiteCard';
import { useLocale } from '@/lib/i18n/useLocale';

interface Props {
  readonly sites: readonly OfficialSite[];
  /** The level that follows the title above it on the page. */
  readonly titleAs?: 'h2' | 'h3';
}

/** How to reach whoever a message names, for a reader who wants to ask them. It never says who wrote it. */
export function SitesToAsk({ sites, titleAs: Title = 'h3' }: Props) {
  const { t } = useLocale();

  return sites.length > 0 ? (
    <section aria-labelledby="mentioned-heading" className="my-5 space-y-3">
      <Title id="mentioned-heading" className="text-content-primary text-base font-bold">
        {t('official.mentioned.title')}
      </Title>
      <p className="body-secondary text-sm leading-6">{t('official.mentioned.advice')}</p>
      {sites.map((site) => (
        <SiteCard key={site.id} site={site} />
      ))}
    </section>
  ) : null;
}

export function MentionedSites({ message }: { readonly message: string }): ReactNode {
  return <SitesToAsk sites={mentionedSites(message)} />;
}
