import { useState } from 'react';

import { useLocale } from '@/lib/i18n/useLocale';

/** Sends one story to someone who may need it: the phone's share sheet, or else the address copied. */
export function ShareStory({ id, title }: { readonly id: string; readonly title: string }) {
  const { t } = useLocale();
  const [status, setStatus] = useState<'copied' | 'failed' | null>(null);

  async function share() {
    const url = `${window.location.origin}/scams#${id}`;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // Closing the share sheet is a choice, not a failure.
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <button
        type="button"
        onClick={() => void share()}
        aria-label={t('scams.shareNamed', { title })}
        className="ui-button ui-button-secondary"
      >
        {t('scams.share')}
      </button>
      <span role="status" className="body-secondary text-sm">
        {status === null ? '' : t(`scams.share.${status}`)}
      </span>
    </div>
  );
}
