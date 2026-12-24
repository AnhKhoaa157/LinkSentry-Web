import { useSyncExternalStore } from 'react';

import { Card } from '@/components/ui/Card';
import { useLocale } from '@/lib/i18n/useLocale';
import { canAddToHomeScreen, canInstall, install, subscribeToInstallPrompt } from '@/pwa/installPrompt';

/** Offers to install the app on Android, which adds it to the share menu, and tells how on an iPhone. */
export function InstallCard() {
  const { t } = useLocale();
  const isOffered = useSyncExternalStore(subscribeToInstallPrompt, canInstall);

  if (canAddToHomeScreen()) {
    return <Card title={t('home.iphoneTitle')} description={t('home.iphoneDescription')} />;
  }

  return isOffered ? (
    <Card title={t('home.installTitle')} description={t('home.installDescription')}>
      <button
        type="button"
        className="ui-button ui-button-secondary"
        onClick={() => void install().catch(() => undefined)}
      >
        {t('home.installButton')}
      </button>
    </Card>
  ) : null;
}
