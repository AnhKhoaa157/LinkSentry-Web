import { useState } from 'react';

import { useLocale } from '@/lib/i18n/useLocale';
import { shareOrCopy } from '@/lib/shareOrCopy';

interface Props {
  readonly path: string;
  readonly title: string;
  /** Words to go before the address, such as a score to beat. */
  readonly text?: string;
  readonly label?: string;
}

/** Sends the address of one part of the site to someone who may need it: the phone's share sheet, or else the address copied. */
export function ShareLink({ path, title, text, label }: Props) {
  const { t } = useLocale();
  const [status, setStatus] = useState<'copied' | 'failed' | null>(null);

  async function share() {
    const url = `${window.location.origin}${path}`;
    const result = await shareOrCopy(
      text === undefined ? { title, url } : { title, text, url },
      text === undefined ? url : `${text} ${url}`,
    );
    setStatus(result === 'shared' ? null : result);
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <button
        type="button"
        onClick={() => void share()}
        aria-label={label === undefined ? t('share.named', { title }) : undefined}
        className="ui-button ui-button-secondary"
      >
        {label ?? t('share.button')}
      </button>
      <span role="status" className="body-secondary text-sm">
        {status === null ? '' : t(`share.${status}`)}
      </span>
    </div>
  );
}
