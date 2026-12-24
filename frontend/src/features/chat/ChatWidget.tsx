import { useEffect, useRef, useState, type FormEvent } from 'react';

import { BusyButton } from '@/components/ui/BusyButton';
import { privatePart } from '@/features/chat/containsLink';
import { hideNumbers } from '@/features/chat/hideNumbers';
import { postChat, type ChatResult, type ChatTurn } from '@/features/chat/postChat';
import { RiskBadge } from '@/features/scanner/components/RiskBadge';
import { normalizeApiError } from '@/lib/api/errors';
import { useServerWakingSince } from '@/lib/api/serverWake';
import { localizeApiError } from '@/lib/i18n/messages';
import type { TranslationKey } from '@/lib/i18n/translations';
import { useLocale } from '@/lib/i18n/useLocale';

const PANEL_ID = 'chat-panel';
const TITLE_ID = 'chat-title';
const MAX_SENT_TURNS = 10;

/** Common questions, answered from local copy: instant, free, and available without the AI. */
const FAQ = [
  ['chat.faq.score.q', 'chat.faq.score.a'],
  ['chat.faq.visit.q', 'chat.faq.visit.a'],
  ['chat.faq.license.q', 'chat.faq.license.a'],
  ['chat.faq.clicked.q', 'chat.faq.clicked.a'],
] as const satisfies ReadonlyArray<readonly [TranslationKey, TranslationKey]>;

interface Entry extends ChatTurn {
  readonly id: number;
  /** Shown to the visitor but never sent, such as an error or a message with a link. */
  readonly isLocalOnly?: boolean;
  /** The assistant could not answer, so the common questions stay on offer below this. */
  readonly offersFaq?: boolean;
}

interface Props {
  readonly isOpen: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly result: ChatResult | null;
  readonly onDetachResult: () => void;
}

/** Whether the visitor is reading on, scrolling down. Any move back up ends that. */
function useIsReadingOn(): boolean {
  const [isReadingOn, setIsReadingOn] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    function handleScroll() {
      const moved = window.scrollY - last;
      // Smaller moves come from an unsteady finger, or from the address bar of a phone browser.
      if (Math.abs(moved) > 8) {
        last = window.scrollY;
        setIsReadingOn(moved > 0);
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return isReadingOn;
}

/** Corner help chat. Every message is rendered as plain text, never as markup or a link. */
export function ChatWidget({ isOpen, onOpenChange, result, onDetachResult }: Props) {
  const { locale, t } = useLocale();
  const [entries, setEntries] = useState<readonly Entry[]>([]);
  const [draft, setDraft] = useState('');
  const [isPending, setIsPending] = useState(false);
  const isServerWaking = useServerWakingSince() !== null;
  const isReadingOn = useIsReadingOn();
  const nextId = useRef(0);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen, result]);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [entries, isPending, isOpen]);

  function entry(role: ChatTurn['role'], content: string, isLocalOnly = false): Entry {
    nextId.current += 1;
    return { id: nextId.current, role, content, isLocalOnly };
  }

  function close() {
    onOpenChange(false);
    launcherRef.current?.focus();
  }

  function send(text: string) {
    const question = text.trim();
    if (question === '' || isPending) {
      return;
    }
    setDraft('');

    const kept = privatePart(question);
    if (kept !== null) {
      const notice = t(kept === 'email' ? 'chat.emailNotice' : 'chat.linkNotice');
      setEntries([...entries, entry('USER', question, true), entry('ASSISTANT', notice, true)]);
      return;
    }

    const next = [...entries, entry('USER', question)];
    setEntries(next);
    setIsPending(true);
    const turns = next
      .filter((item) => !item.isLocalOnly)
      .slice(-MAX_SENT_TURNS)
      .map(({ role, content }) => ({ role, content: role === 'USER' ? hideNumbers(content) : content }));
    void postChat(turns, result, { locale })
      .then((reply) => setEntries((current) => [...current, entry('ASSISTANT', reply)]))
      .catch((error: unknown) =>
        setEntries((current) => [
          ...current,
          { ...entry('ASSISTANT', localizeApiError(t, normalizeApiError(error)), true), offersFaq: true },
        ]),
      )
      .finally(() => setIsPending(false));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    send(draft);
  }

  const isFaqOffered = entries.length === 0 ? result === null : entries.at(-1)?.offersFaq === true;

  return (
    <div className="chat-widget">
      {isOpen ? (
        <section
          id={PANEL_ID}
          role="dialog"
          aria-labelledby={TITLE_ID}
          className="chat-panel surface-panel"
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              close();
            }
          }}
        >
          <div className="border-border-default flex items-center justify-between gap-3 border-b px-4 py-3">
            <div>
              <h2 id={TITLE_ID} className="text-content-primary text-sm font-bold">
                {t('chat.title')}
              </h2>
              <p className="body-muted text-xs">{t('chat.subtitle')}</p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label={t('chat.close')}
              className="ui-button ui-button-quiet px-3"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>

          {/* Focusable, so that the keyboard can scroll it. */}
          <div
            ref={logRef}
            role="log"
            aria-live="polite"
            aria-label={t('chat.log')}
            tabIndex={0}
            className="chat-log"
          >
            <p className="chat-bubble">{t('chat.greeting')}</p>
            {entries.map((item) => (
              <p key={item.id} className="chat-bubble" data-role={item.role}>
                {item.content}
              </p>
            ))}
            {isPending ? (
              <p className="chat-bubble body-muted">
                {t(isServerWaking ? 'server.waiting' : 'chat.thinking')}
              </p>
            ) : null}

            {isFaqOffered ? (
              <ul className="flex flex-col items-start gap-2" aria-label={t('chat.faqLabel')}>
                {FAQ.map(([questionKey, answerKey]) => (
                  <li key={questionKey}>
                    <button
                      type="button"
                      className="chat-chip"
                      onClick={() => {
                        setEntries([
                          ...entries,
                          entry('USER', t(questionKey)),
                          { ...entry('ASSISTANT', t(answerKey)), offersFaq: entries.length > 0 },
                        ]);
                        inputRef.current?.focus();
                      }}
                    >
                      {t(questionKey)}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <form onSubmit={handleSubmit} className="border-border-default space-y-2 border-t p-3">
            {result ? (
              <div className="surface-inset space-y-2 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-content-primary flex flex-wrap items-center gap-2 text-xs font-bold">
                    {t('chat.attached', { score: result.score })}
                    <RiskBadge riskLevel={result.riskLevel} />
                  </p>
                  <button
                    type="button"
                    onClick={onDetachResult}
                    aria-label={t('chat.detach')}
                    className="ui-button ui-button-quiet px-2"
                  >
                    <span aria-hidden="true">✕</span>
                  </button>
                </div>
                <button
                  type="button"
                  className="chat-chip"
                  disabled={isPending}
                  onClick={() => send(t('chat.explainResult'))}
                >
                  {t('chat.explainResult')}
                </button>
              </div>
            ) : null}

            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                rows={2}
                maxLength={1000}
                value={draft}
                aria-label={t('chat.inputLabel')}
                placeholder={t('chat.placeholder')}
                className="ui-input min-w-0 flex-1 resize-none px-3 py-2 text-sm"
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  // isComposing: Enter also confirms Vietnamese and other IME input.
                  if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    send(draft);
                  }
                }}
              />
              <BusyButton
                type="submit"
                isBusy={isPending || draft.trim() === ''}
                className="ui-button ui-button-primary"
              >
                {t('chat.send')}
              </BusyButton>
            </div>
            <p className="body-muted text-xs leading-5">{t('chat.privacy')}</p>
          </form>
        </section>
      ) : null}

      <button
        ref={launcherRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? PANEL_ID : undefined}
        aria-label={isOpen ? t('chat.close') : t('chat.open')}
        onClick={() => (isOpen ? close() : onOpenChange(true))}
        className="chat-launcher"
        data-aside={!isOpen && isReadingOn ? '' : undefined}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 5h16v11H9l-5 4z" />
          <path d="M8 9h8M8 12h5" />
        </svg>
      </button>
    </div>
  );
}
