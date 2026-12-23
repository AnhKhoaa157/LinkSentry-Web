import { Badge } from '@/components/ui/Badge';
import { BusyButton } from '@/components/ui/BusyButton';
import { formatDate } from '@/features/admin/formatDate';
import type { DeviceLookupResponse } from '@/features/admin/schemas/adminLicense';
import type { TranslationKey } from '@/lib/i18n/translations';
import { useLocale } from '@/lib/i18n/useLocale';

/** A device found by its activation code. */
export function DeviceDetail({
  device,
  onRevoke,
  isRevoking,
}: {
  readonly device: DeviceLookupResponse;
  readonly onRevoke: () => void;
  readonly isRevoking: boolean;
}) {
  const { locale, t } = useLocale();
  const stateKey: Record<DeviceLookupResponse['state'], TranslationKey> = {
    PENDING: 'admin.management.deviceState.pending',
    LICENSED: 'admin.management.deviceState.licensed',
    EXPIRED: 'admin.management.deviceState.expired',
    REVOKED: 'admin.management.deviceState.revoked',
  };

  return (
    <div className="surface-inset mt-4 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-content-primary font-bold">{device.activationCode}</h3>
          <p className="body-secondary mt-1 text-sm">
            {device.clientLabel ?? t('admin.management.unlabelledDevice')}
          </p>
        </div>
        <Badge tone={device.state === 'LICENSED' ? 'accent' : device.state === 'PENDING' ? 'muted' : 'high'}>
          {t(stateKey[device.state])}
        </Badge>
      </div>
      <dl className="body-secondary mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="body-muted text-xs font-bold tracking-wide uppercase">
            {t('admin.management.created')}
          </dt>
          <dd className="text-content-primary mt-1">{formatDate(device.createdAt, locale)}</dd>
        </div>
        <div>
          <dt className="body-muted text-xs font-bold tracking-wide uppercase">
            {t('admin.management.license')}
          </dt>
          <dd className="text-content-primary mt-1">
            {device.licenseId ?? t('admin.management.notAssigned')}
          </dd>
        </div>
      </dl>
      <BusyButton
        type="button"
        onClick={onRevoke}
        isBusy={isRevoking}
        disabled={device.licenseId === null}
        className="ui-button mt-4 border-rose-700/60 bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300"
      >
        {isRevoking
          ? t('admin.management.revoking')
          : device.licenseId === null
            ? t('admin.management.noAssignment')
            : t('admin.management.revokeDevice')}
      </BusyButton>
    </div>
  );
}
