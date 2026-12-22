import { useSyncExternalStore } from 'react';

import { Card } from '@/components/ui/Card';
import { useLocale } from '@/lib/i18n/useLocale';
import { canInstall, install, subscribeToInstallPrompt } from '@/pwa/installPrompt';

/** Offers to install the app, on phones where that adds it to the share menu. */
export function InstallCard() {
  const { t } = useLocale();
  const isOffered = useSyncExternalStore(subscribeToInstallPrompt, canInstall);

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
