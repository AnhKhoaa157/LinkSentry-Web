import { mentionedSites } from '@/features/official/findSites';
import { SiteCard } from '@/features/official/SiteCard';
import { useLocale } from '@/lib/i18n/useLocale';

/** How to reach whoever a message names, for a reader who wants to ask them. It never says who wrote it. */
export function MentionedSites({ message }: { readonly message: string }) {
  const { t } = useLocale();
  const sites = mentionedSites(message);

  return sites.length > 0 ? (
    <section aria-labelledby="mentioned-heading" className="my-5 space-y-3">
      <h3 id="mentioned-heading" className="text-content-primary text-base font-bold">
        {t('official.mentioned.title')}
      </h3>
      <p className="body-secondary text-sm leading-6">{t('official.mentioned.advice')}</p>
      {sites.map((site) => (
        <SiteCard key={site.id} site={site} />
      ))}
    </section>
  ) : null;
}
