import { useEffect, useState } from 'react';

import { StatusDot } from '@/components/ui/StatusDot';
import { useServerWakingSince } from '@/lib/api/serverWake';
import { useLocale } from '@/lib/i18n/useLocale';

/** Explains the wait while a sleeping API server starts. Renders nothing while the server is up. */
export function ServerWakeNotice() {
  const since = useServerWakingSince();
  return since === null ? null : <WakeStatus since={since} />;
}

function WakeStatus({ since }: { readonly since: number }) {
  const { t } = useLocale();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1_000);
    return () => window.clearInterval(timer);
  }, []);

  const seconds = Math.max(0, Math.floor((now - since) / 1_000));
  const time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');

  return (
    <div className="server-wake border-border-default border-t">
      <div className="page-container text-content-secondary flex items-start gap-3 py-2.5 text-sm leading-5">
        <StatusDot state="pending" className="mt-1.5" />
        <p role="status" className="min-w-0 flex-1">
          {t(navigator.onLine ? 'server.starting' : 'server.offline')}
        </p>
        {/* Outside the live region, so that a screen reader does not read out every second. */}
        <p className="body-muted shrink-0 tabular-nums">{t('server.waited', { time })}</p>
      </div>
    </div>
  );
}
