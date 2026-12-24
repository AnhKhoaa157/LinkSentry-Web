import { Link } from 'react-router';

import type { QrAction } from '@/features/scanner/qr/qrAction';
import { useLocale } from '@/lib/i18n/useLocale';

/** What a QR code without a web link would make a phone do. Never a verdict on who made it. */
export function QrActionResult({ action }: { readonly action: QrAction }) {
  const { t } = useLocale();
  const { kind } = action;
  const written = 'text' in action ? action.text : '';

  return (
    <section aria-labelledby="qr-action-heading" className="surface-inset mt-5 p-4 sm:p-5">
      <h3 id="qr-action-heading" className="text-content-primary text-base font-bold wrap-anywhere">
        {kind === 'call' || kind === 'sms'
          ? t(`scanner.qrAction.${kind}.what`, { number: action.number })
          : kind === 'wifi'
            ? t('scanner.qrAction.wifi.what', { name: action.name })
            : t(`scanner.qrAction.${kind}.what`)}
      </h3>
      {written === '' ? null : (
        <p className="text-content-primary mt-2 max-h-40 overflow-y-auto text-sm leading-6 wrap-anywhere whitespace-pre-wrap">
          {written}
        </p>
      )}
      <p className="body-secondary mt-1 text-sm leading-6">{t(`scanner.qrAction.${kind}.advice`)}</p>
      {kind === 'login' || kind === 'app' ? (
        <p className="mt-3 text-sm font-bold">
          <Link to="/scams#qrlogin" className="underline underline-offset-4">
            {t('scanner.signs.story')}
          </Link>
        </p>
      ) : null}
      <p className="body-muted mt-3 text-xs leading-5">{t('scanner.qrAction.private')}</p>
    </section>
  );
}
