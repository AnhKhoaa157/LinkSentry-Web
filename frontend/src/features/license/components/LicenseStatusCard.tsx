import { useState } from 'react';

import { BusyButton } from '@/components/ui/BusyButton';
import { Badge } from '@/components/ui/Badge';
import { useLicense } from '@/features/license/context/useLicense';
import { TIER_NAMES } from '@/features/license/tiers';
import type { DeviceState } from '@/features/license/schemas/deviceResponse';
import type { TranslationKey } from '@/lib/i18n/translations';
import { useLocale } from '@/lib/i18n/useLocale';
import { cn } from '@/lib/utils/cn';

const STATE_TEXT_KEY: Record<DeviceState, TranslationKey> = {
  PENDING: 'license.state.pending',
  LICENSED: 'license.state.licensed',
  EXPIRED: 'license.state.expired',
  REVOKED: 'license.state.revoked',
};

const STATE_TONE: Record<DeviceState, 'muted' | 'low' | 'moderate' | 'critical'> = {
  PENDING: 'muted',
  LICENSED: 'low',
  EXPIRED: 'moderate',
  REVOKED: 'critical',
};

const STATE_DESCRIPTION_KEY: Record<DeviceState, TranslationKey> = {
  PENDING: 'license.description.pending',
  LICENSED: 'license.description.licensed',
  EXPIRED: 'license.description.expired',
  REVOKED: 'license.description.revoked',
};

type CopyStatus = 'idle' | 'copied' | 'failed';

interface LicenseStatusCardProps {
  readonly variant?: 'default' | 'compact';
}

/**
 * Full status card: state, a safe Copy activation code action while unlicensed, and license
 * expiry while licensed. Used on the dedicated License page and in the extension popup. Never
 * renders the device credential — only the public activation code.
 */
export function LicenseStatusCard({ variant = 'default' }: LicenseStatusCardProps) {
  const { state, accessTier, activationCode, licenseExpiresAt, isLoading, refresh } = useLicense();
  const { locale, t } = useLocale();
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle');
  const [isRefreshing, setIsRefreshing] = useState(false);

  async function handleCopy(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
  }

  async function handleRefresh() {
    setIsRefreshing(true);
    setCopyStatus('idle');
    try {
      await refresh();
    } finally {
      setIsRefreshing(false);
    }
  }

  const refreshButton = (
    <BusyButton
      onClick={() => void handleRefresh()}
      isBusy={isRefreshing}
      className="license-status-card__refresh ui-button ui-button-quiet px-0 underline underline-offset-4 aria-disabled:opacity-50"
    >
      {isRefreshing ? t('license.checkingAgain') : t('license.checkAgain')}
    </BusyButton>
  );

  if (isLoading) {
    return (
      <p
        role="status"
        className={cn(
          'license-status-card license-status-card--loading surface-inset text-content-secondary text-sm',
          variant === 'default' ? 'p-5' : 'license-status-card--compact',
        )}
      >
        {t('license.checking')}
      </p>
    );
  }

  if (state === null) {
    return (
      <div
        className={cn(
          'license-status-card surface-inset',
          variant === 'default' ? 'space-y-3 p-5' : 'license-status-card--compact',
        )}
      >
        <p role="status" className="license-status-card__summary text-content-secondary text-sm">
          {t('license.unknown')}
        </p>
        {refreshButton}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'license-status-card surface-inset',
        variant === 'default' ? 'space-y-5 p-5' : 'license-status-card--compact',
      )}
    >
      <div className="license-status-card__summary flex flex-wrap items-center gap-2">
        <Badge tone={STATE_TONE[state]}>{t(STATE_TEXT_KEY[state])}</Badge>
        {state === 'LICENSED' && accessTier ? <Badge tone="accent">{TIER_NAMES[accessTier]}</Badge> : null}
        {state === 'LICENSED' ? (
          <span className="license-status-card__expiry text-content-secondary text-sm">
            {licenseExpiresAt
              ? t('license.renewsOrExpires', { date: formatDate(licenseExpiresAt, locale) })
              : t('license.noExpiry')}
          </span>
        ) : null}
      </div>

      <p className="license-status-card__description text-content-secondary text-sm">
        {t(STATE_DESCRIPTION_KEY[state])}
      </p>

      {state === 'EXPIRED' && licenseExpiresAt ? (
        <p className="license-status-card__expired-on text-content-muted text-xs">
          {t('license.expiredOn', { date: formatDate(licenseExpiresAt, locale) })}
        </p>
      ) : null}

      {state !== 'LICENSED' && activationCode ? (
        <div className="license-status-card__activation surface-panel p-4">
          <p className="text-content-primary text-sm font-bold">{t('license.pendingActivation.title')}</p>
          <p className="text-content-secondary mt-1 text-sm">{t('license.pendingActivation.body')}</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <code className="border-border-strong bg-surface-inset text-content-primary rounded-lg border px-3 py-2 font-mono text-base tracking-wider">
              {activationCode}
            </code>
            <button
              type="button"
              onClick={() => void handleCopy(activationCode)}
              className="ui-button ui-button-secondary"
            >
              {t('license.copyButton')}
            </button>
          </div>
          <p role="status" className="text-content-secondary mt-2 text-xs">
            {copyStatus === 'copied'
              ? t('license.copyStatus.copied')
              : copyStatus === 'failed'
                ? t('license.copyStatus.failed')
                : ''}
          </p>
        </div>
      ) : null}

      {refreshButton}
    </div>
  );
}

function formatDate(value: string, locale: 'en' | 'vi'): string {
  return new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-US', {
    dateStyle: 'medium',
  }).format(new Date(value));
}
