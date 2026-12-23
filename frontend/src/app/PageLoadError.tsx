import { useLocale } from '@/lib/i18n/useLocale';

/** Shown in place of a page whose file could not be loaded. */
export function PageLoadError() {
  const { t } = useLocale();

  return (
    <div role="alert" className="surface-panel mx-auto w-full max-w-xl space-y-4 p-6">
      <p className="body-secondary text-base leading-7">{t('page.loadError')}</p>
      <button type="button" onClick={() => window.location.reload()} className="ui-button ui-button-primary">
        {t('page.reload')}
      </button>
    </div>
  );
}
