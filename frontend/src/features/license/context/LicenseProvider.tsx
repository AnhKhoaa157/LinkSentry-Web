import type { ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { bootstrapDevice, getDeviceStatus } from '@/features/license/api/device';
import { LicenseContext, type LicenseContextValue } from '@/features/license/context/LicenseContext';
import type { DeviceState } from '@/features/license/schemas/deviceResponse';
import type { LicenseTier } from '@/features/license/tiers';
import { deviceCredentialStorage } from '@/lib/device/deviceCredentialStorage';
import { normalizeApiError } from '@/lib/api/errors';

interface LicenseProviderProps {
  readonly children: ReactNode;
  /** Cosmetic only, shown to an admin inspecting the device — never used in any access decision. */
  readonly clientLabel: string;
}

/**
 * Owns device installation bootstrap and status. On mount: use a stored credential if one exists,
 * otherwise create a new installation. A credential that the server no longer recognises
 * (`INVALID_DEVICE_CREDENTIAL`, e.g. after a database reset) is replaced by bootstrapping a fresh
 * installation; a recognised-but-unlicensed, expired, or revoked device is left exactly as the
 * server reports it and falls back to trial scanning — its credential is never cleared, since it
 * remains this device's valid identity.
 */
export function LicenseProvider({ children, clientLabel }: LicenseProviderProps) {
  const [state, setState] = useState<DeviceState | null>(null);
  const [activationCode, setActivationCode] = useState<string | null>(null);
  const [licenseExpiresAt, setLicenseExpiresAt] = useState<string | null>(null);
  const [tier, setTier] = useState<LicenseTier | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const setup = useRef<Promise<void> | null>(null);

  const bootstrap = useCallback(async () => {
    const response = await bootstrapDevice(clientLabel);
    await deviceCredentialStorage.set(response.credential);
    setState('PENDING');
    setActivationCode(response.activationCode);
    setLicenseExpiresAt(null);
    setTier(null);
  }, [clientLabel]);

  const checkStatus = useCallback(async () => {
    try {
      const response = await getDeviceStatus();
      setState(response.state);
      setActivationCode(response.activationCode);
      setLicenseExpiresAt(response.licenseExpiresAt);
      setTier(response.tier ?? null);
    } catch (error) {
      const apiError = normalizeApiError(error);
      if (apiError.code === 'INVALID_DEVICE_CREDENTIAL') {
        await deviceCredentialStorage.clear();
        await bootstrap();
      }
      // Any other failure (network error, 5xx, rate limited) leaves the existing
      // state and the stored credential untouched — a transient failure must not
      // look like, or cause, a revoked device.
    }
  }, [bootstrap]);

  // Bootstrap creates a device row as a side effect, so every caller shares one setup, including
  // React's development Strict Mode double-invoke. Only a failed one runs again, on demand.
  const ensureReady = useCallback(() => {
    setup.current ??= (async () => {
      if ((await deviceCredentialStorage.get()) === null) {
        await bootstrap();
      } else {
        await checkStatus();
      }
    })().catch((error: unknown) => {
      setup.current = null;
      throw error;
    });
    return setup.current;
  }, [bootstrap, checkStatus]);

  useEffect(() => {
    // After a failure, state stays null and the UI shows a safe unknown fallback.
    void ensureReady()
      .catch(() => undefined)
      .finally(() => setIsLoading(false));
  }, [ensureReady]);

  const refresh = useCallback(async () => {
    // Never next to a running setup: two of them could create two installations.
    await setup.current?.catch(() => undefined);
    setup.current = null;
    await ensureReady().catch(() => undefined);
  }, [ensureReady]);

  const value = useMemo<LicenseContextValue>(
    () => ({
      state,
      activationCode,
      licenseExpiresAt,
      isLoading,
      isLicensed: state === 'LICENSED',
      accessTier: state === null ? null : state === 'LICENSED' ? (tier ?? 'PLUS') : 'FREE',
      ensureReady,
      refresh,
    }),
    [state, activationCode, licenseExpiresAt, tier, isLoading, ensureReady, refresh],
  );

  return <LicenseContext.Provider value={value}>{children}</LicenseContext.Provider>;
}
