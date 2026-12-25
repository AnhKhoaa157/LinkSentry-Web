import { useState } from 'react';

import type { RelatedScamId } from '@/features/scams/relatedScam';
import type { MessageSign } from '@/features/scanner/messageSigns';
import { useLocale } from '@/lib/i18n/useLocale';
import { shareOrCopy } from '@/lib/shareOrCopy';

interface Props {
  readonly signs: readonly MessageSign[];
  /** The scam on the scams page that the message looks like. */
  readonly story: RelatedScamId | undefined;
}

/**
 * Asks somebody by message what they think. Only the signs go along: this is never handed the
 * message, which may hold a code, a card number or a link that nobody else should open.
 */
export function AskFamily({ signs, story }: Props) {
  const { t } = useLocale();
  const [asked, setAsked] = useState<{ readonly text: string; readonly status: 'copied' | 'failed' } | null>(
    null,
  );

  const text = [
    t('family.message.start'),
    ...signs.map((sign) => `- ${t(`scanner.signs.${sign}.what`)}`),
    ...(story === undefined
      ? []
      : [t('family.message.story', { url: `${window.location.origin}/scams#${story}` })]),
    t('family.message.end'),
  ].join('\n');

  async function send() {
    const status = await shareOrCopy({ text }, text);
    setAsked(status === 'shared' ? null : { text, status });
  }

  return (
    <div className="my-4 flex flex-wrap items-center gap-x-3 gap-y-2">
      <button type="button" onClick={() => void send()} className="ui-button ui-button-secondary">
        {t('family.send')}
      </button>
      {/* What was said about another message no longer holds. */}
      <span role="status" className="body-secondary text-sm">
        {asked?.text === text ? t(`family.${asked.status}`) : ''}
      </span>
      <p className="body-muted w-full text-xs leading-5">{t('family.sendNote')}</p>
    </div>
  );
}
