import { useState } from 'react';

import { PoliceLetter } from '@/features/help/PoliceLetter';
import { useLocale } from '@/lib/i18n/useLocale';

/** In the order a bank asks for them. */
const FIELDS = ['when', 'amount', 'from', 'to', 'contact', 'story'] as const;
type Field = (typeof FIELDS)[number];

const EMPTY: Readonly<Record<Field, string>> = {
  when: '',
  amount: '',
  from: '',
  to: '',
  contact: '',
  story: '',
};

/**
 * Puts what a bank and the police ask for into one text, to read out, to paste, or to print as a letter. What is typed here
 * stays in the memory of this page: it is not sent, not stored, and gone when the page is left.
 */
export function LossReport() {
  const { t } = useLocale();
  const [values, setValues] = useState(EMPTY);
  const [status, setStatus] = useState<'copied' | 'failed' | null>(null);

  const facts = FIELDS.filter((field) => values[field].trim() !== '').map(
    (field) => `${t(`lossReport.${field}`)}: ${values[field].trim()}`,
  );
  const report = [t('lossReport.opening'), ...facts, t('lossReport.request')].join('\n');

  async function copy() {
    try {
      await navigator.clipboard.writeText(report);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  }

  return (
    <details className="surface-inset mt-5 p-4 sm:p-5">
      <summary className="chevron text-content-primary cursor-pointer text-base font-bold">
        {t('lossReport.title')}
      </summary>
      <p className="body-secondary mt-3 text-sm leading-6">{t('lossReport.intro')}</p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {FIELDS.map((field) => {
          const props = {
            id: `loss-${field}`,
            value: values[field],
            autoComplete: 'off',
            placeholder: t(`lossReport.${field}.example`),
            onChange: (event: { target: { value: string } }) => {
              setValues({ ...values, [field]: event.target.value });
              setStatus(null);
            },
          };
          return (
            <div
              key={field}
              className={field === 'contact' || field === 'story' ? 'sm:col-span-2' : undefined}
            >
              <label htmlFor={props.id} className="text-content-primary text-sm font-bold">
                {t(`lossReport.${field}`)}
              </label>
              {field === 'story' ? (
                <textarea
                  {...props}
                  rows={3}
                  maxLength={1000}
                  className="ui-input mt-1.5 px-3 py-2 text-base"
                />
              ) : (
                <input
                  {...props}
                  type="text"
                  maxLength={200}
                  className="ui-input mt-1.5 min-h-12 px-3 text-base"
                />
              )}
            </div>
          );
        })}
      </div>

      {facts.length > 0 ? (
        <>
          <h3 className="text-content-primary mt-5 text-sm font-bold">{t('lossReport.preview')}</h3>
          <p className="surface-panel text-content-primary mt-2 p-4 text-base leading-7 wrap-anywhere whitespace-pre-line">
            {report}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
            <button type="button" onClick={() => void copy()} className="ui-button ui-button-primary">
              {t('lossReport.copy')}
            </button>
            <button type="button" onClick={() => window.print()} className="ui-button ui-button-secondary">
              {t('lossReport.print')}
            </button>
            <span role="status" className="body-secondary text-sm">
              {status === null ? '' : t(`lossReport.${status}`)}
            </span>
          </div>
          <p className="body-secondary mt-3 text-sm leading-6">{t('lossReport.print.note')}</p>
          <PoliceLetter facts={values} />
        </>
      ) : null}
      <p className="body-muted mt-4 text-xs leading-5">{t('lossReport.private')}</p>
    </details>
  );
}
