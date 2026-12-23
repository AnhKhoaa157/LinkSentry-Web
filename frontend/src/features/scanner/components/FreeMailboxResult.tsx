import { useLocale } from '@/lib/i18n/useLocale';

/** What an address at a free mail service tells, for which there is no domain worth scoring. */
export function FreeMailboxResult({ domain }: { readonly domain: string }) {
  const { t } = useLocale();

  return (
    <section aria-labelledby="mailbox-heading" className="surface-inset mt-5 p-4 sm:p-5">
      <h3 id="mailbox-heading" className="text-content-primary text-base font-bold wrap-anywhere">
        {t('scanner.sender.free.what', { domain })}
      </h3>
      <p className="body-secondary mt-1 text-sm leading-6">{t('scanner.sender.free.advice')}</p>
      <p className="body-muted mt-3 text-xs leading-5">{t('scanner.sender.free.note')}</p>
    </section>
  );
}
