import type { ReactNode } from 'react';

import type { Transfer } from '@/features/scanner/qr/transferCode';
import { useLocale } from '@/lib/i18n/useLocale';

interface Props {
  readonly transfer: Transfer;
  /** The level that follows the title above it on the page. */
  readonly titleAs?: 'h2' | 'h3';
  /** Leads to the questions before a payment: a route on the website, a new tab from the extension. */
  readonly payLink: ReactNode;
}

/** Where a VietQR code sends the money, and what to compare. Never a verdict on who gets it. */
export function TransferResult({ transfer, titleAs: Title = 'h3', payLink }: Props) {
  const { locale, t } = useLocale();
  const { bank, account, amount, note, isCard } = transfer;
  const money = new Intl.NumberFormat(locale === 'vi' ? 'vi-VN' : 'en-US', {
    style: 'currency',
    currency: 'VND',
  });

  return (
    <section aria-labelledby="transfer-heading" className="surface-inset mt-5 p-4 sm:p-5">
      <Title id="transfer-heading" className="text-content-primary text-base font-bold">
        {t('scanner.transfer.title')}
      </Title>
      <dl className="mt-3 space-y-2.5">
        <Row name={t('scanner.transfer.bank')}>{bank}</Row>
        <Row name={t(isCard ? 'scanner.transfer.card' : 'scanner.transfer.account')}>
          <span className="font-mono text-lg">{account}</span>
        </Row>
        <Row name={t('scanner.transfer.amount')}>
          {amount === null ? t('scanner.transfer.anyAmount') : money.format(amount)}
        </Row>
        {note === null ? null : <Row name={t('scanner.transfer.note')}>{note}</Row>}
      </dl>
      <ul className="body-secondary mt-4 list-disc space-y-1.5 pl-5 text-sm leading-6">
        <li>{t('scanner.transfer.compare')}</li>
        <li>{t('scanner.transfer.receive')}</li>
        <li>{t('scanner.transfer.sticker')}</li>
      </ul>
      <div className="text-accent-strong mt-3 text-sm font-bold *:text-left *:underline *:underline-offset-4">
        {payLink}
      </div>
      <p className="body-muted mt-3 text-xs leading-5">{t('scanner.transfer.private')}</p>
    </section>
  );
}

function Row({ name, children }: { readonly name: string; readonly children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-3">
      <dt className="body-secondary w-32 text-sm">{name}</dt>
      <dd className="text-content-primary min-w-0 flex-1 basis-40 text-base font-bold wrap-anywhere">
        {children}
      </dd>
    </div>
  );
}
