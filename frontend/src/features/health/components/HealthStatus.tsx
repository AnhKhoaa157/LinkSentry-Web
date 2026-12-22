import { BusyButton } from '@/components/ui/BusyButton';
import { StatusDot } from '@/components/ui/StatusDot';
import { useHealth } from '@/features/health/api/useHealth';
import { normalizeApiError } from '@/lib/api/errors';
import { localizeApiError } from '@/lib/i18n/messages';
import { useLocale } from '@/lib/i18n/useLocale';

/** Shows API reachability with explicit text, recovery, and live-state feedback. */
export function HealthStatus() {
  const { data, isPending, isError, error, refetch, isFetching } = useHealth();
  const { t } = useLocale();

  const label = isPending
    ? t('health.checking')
    : isError
      ? t('health.offline')
      : data.status === 'UP'
        ? t('health.online')
        : data.status;
  const state = isPending ? 'pending' : isError ? 'offline' : 'online';

  return (
    <div className="flex flex-wrap items-center justify-between gap-4" aria-live="polite">
      <p className="flex items-center gap-3 text-sm">
        <StatusDot state={state} />
        <span className="body-muted">
          {t('health.api')} {label}
        </span>
      </p>

      {isError ? (
        <div className="flex flex-wrap items-center gap-3">
          <p role="alert" className="body-secondary text-sm">
            {localizeApiError(t, normalizeApiError(error))}
          </p>
          <BusyButton
            onClick={() => void refetch()}
            isBusy={isFetching}
            className="ui-button ui-button-secondary min-h-9 px-3 text-xs"
          >
            {isFetching ? t('health.retrying') : t('health.retry')}
          </BusyButton>
        </div>
      ) : null}
    </div>
  );
}
