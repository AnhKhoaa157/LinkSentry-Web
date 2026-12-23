import type { FormEvent } from 'react';

import { Badge } from '@/components/ui/Badge';
import { BusyButton } from '@/components/ui/BusyButton';
import { TierSelect } from '@/features/admin/components/TierSelect';
import { formatDate, formatExpiry } from '@/features/admin/formatDate';
import type { LicenseResponse } from '@/features/admin/schemas/adminLicense';
import type { LicenseTier } from '@/features/license/tiers';
import { useLocale } from '@/lib/i18n/useLocale';

interface Props {
  readonly license: LicenseResponse;
  readonly grantCode: string;
  readonly setGrantCode: (value: string) => void;
  readonly grantFormError: string | null;
  readonly extendExpiryDate: string;
  readonly setExtendExpiryDate: (value: string) => void;
  readonly extendNoExpiry: boolean;
  readonly setExtendNoExpiry: (value: boolean) => void;
  readonly extendFormError: string | null;
  readonly onGrant: (event: FormEvent<HTMLFormElement>) => void;
  readonly onExtend: (event: FormEvent<HTMLFormElement>) => void;
  readonly onChangeTier: (tier: LicenseTier) => void;
  readonly isTierPending: boolean;
  readonly onRevoke: () => void;
  readonly isGrantPending: boolean;
  readonly isExtendPending: boolean;
  readonly isRevokePending: boolean;
}

/** One license: its devices, its type, and the forms that change it. */
export function LicenseDetail({
  license,
  grantCode,
  setGrantCode,
  grantFormError,
  extendExpiryDate,
  setExtendExpiryDate,
  extendNoExpiry,
  setExtendNoExpiry,
  extendFormError,
  onGrant,
  onExtend,
  onChangeTier,
  isTierPending,
  onRevoke,
  isGrantPending,
  isExtendPending,
  isRevokePending,
}: Props) {
  const { locale, t } = useLocale();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-content-primary text-lg font-bold">{license.label}</h3>
          <p className="body-secondary mt-1 text-sm">
            {t('admin.management.created')} {formatDate(license.createdAt, locale)} ·{' '}
            {formatExpiry(license.expiresAt, locale, t)}
          </p>
        </div>
        <Badge tone={license.revoked ? 'high' : 'accent'}>
          {license.revoked ? t('admin.management.revoked') : t('admin.management.active')}
        </Badge>
      </div>

      <section aria-labelledby="attached-devices-heading">
        <h4 id="attached-devices-heading" className="text-content-primary text-sm font-bold">
          {t('admin.management.attachedDevices')}
        </h4>
        {license.devices.length === 0 ? (
          <p className="body-secondary mt-2 text-sm">{t('admin.management.noDevices')}</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {license.devices.map((device) => (
              <li key={device.deviceId} className="surface-inset p-3 text-sm">
                <span className="text-content-primary font-mono font-bold">{device.activationCode}</span>
                <span className="body-secondary ml-2">
                  {device.clientLabel ?? t('admin.management.unlabelledDevice')}
                </span>
                <span className="body-muted mt-1 block text-xs">
                  {t('admin.management.granted', { date: formatDate(device.grantedAt, locale) })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <TierSelect
        id="license-tier"
        value={license.tier}
        onChange={onChangeTier}
        disabled={isTierPending || license.revoked}
      />

      <form onSubmit={onGrant} noValidate className="surface-inset space-y-3 p-4">
        <h4 className="text-content-primary text-sm font-bold">{t('admin.management.grantTitle')}</h4>
        <label className="ui-label" htmlFor="grant-device-code">
          {t('admin.management.pastedCode')}
          <input
            id="grant-device-code"
            value={grantCode}
            onChange={(event) => setGrantCode(event.target.value)}
            maxLength={32}
            required
            className="ui-input mt-2 px-3 py-2.5 font-mono font-normal"
          />
        </label>
        {grantFormError ? (
          <p role="alert" className="text-danger text-sm">
            {grantFormError}
          </p>
        ) : null}
        <BusyButton
          type="submit"
          isBusy={isGrantPending}
          disabled={license.revoked}
          className="ui-button ui-button-primary"
        >
          {isGrantPending ? t('admin.management.granting') : t('admin.management.grant')}
        </BusyButton>
      </form>

      <form onSubmit={onExtend} noValidate className="surface-inset space-y-3 p-4">
        <h4 className="text-content-primary text-sm font-bold">{t('admin.management.changeExpiry')}</h4>
        <label className="ui-label" htmlFor="extend-license-expiry">
          {t('admin.management.newExpiry')}
          <input
            id="extend-license-expiry"
            type="date"
            value={extendExpiryDate}
            disabled={extendNoExpiry}
            onChange={(event) => setExtendExpiryDate(event.target.value)}
            className="ui-input mt-2 px-3 py-2.5 font-normal"
          />
        </label>
        <label className="body-secondary flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={extendNoExpiry}
            onChange={(event) => setExtendNoExpiry(event.target.checked)}
          />
          {t('admin.management.noExpiryOption')}
        </label>
        {extendFormError ? (
          <p role="alert" className="text-danger text-sm">
            {extendFormError}
          </p>
        ) : null}
        <BusyButton type="submit" isBusy={isExtendPending} className="ui-button ui-button-secondary">
          {isExtendPending ? t('admin.management.saving') : t('admin.management.saveExpiry')}
        </BusyButton>
      </form>

      <BusyButton
        type="button"
        onClick={onRevoke}
        isBusy={isRevokePending}
        disabled={license.revoked}
        className="ui-button border-rose-700/60 bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300"
      >
        {isRevokePending
          ? t('admin.management.revoking')
          : license.revoked
            ? t('admin.management.licenseRevoked')
            : t('admin.management.revokeLicense')}
      </BusyButton>
    </div>
  );
}
