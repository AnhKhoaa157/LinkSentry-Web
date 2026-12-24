import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

import type { Locale } from '@/lib/i18n/locale';
import { useLocale } from '@/lib/i18n/useLocale';

/**
 * Reads a part of the page aloud, for someone who finds the text hard to read. Only for the site's own
 * words, never for what a visitor typed. Uses a voice installed on the device and shows nothing where
 * there is none for the language.
 */
export function ReadAloud({ title, lines }: { readonly title: string; readonly lines: readonly string[] }) {
  const { locale, t } = useLocale();
  const voice = useSyncExternalStore(onVoicesChange, () => findVoice(locale));
  const [isReading, setIsReading] = useState(false);
  const last = useRef<SpeechSynthesisUtterance | null>(null);

  function stop() {
    if (last.current !== null) {
      last.current = null;
      window.speechSynthesis.cancel();
    }
    setIsReading(false);
  }

  // The voice goes on after its page is left, and in the old language after a change.
  useEffect(() => stop, [locale]);

  if (voice === undefined) {
    return null;
  }

  function read(voice: SpeechSynthesisVoice) {
    // Stops another part of the page, which then hears of it.
    window.speechSynthesis.cancel();
    // One by one, because some browsers fall silent in the middle of a long text.
    const utterances = [title, ...lines].map((line) => {
      const utterance = new SpeechSynthesisUtterance(line);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = 0.9;
      return utterance;
    });
    const end = utterances.at(-1) ?? null;
    const finish = () => {
      if (last.current === end) {
        last.current = null;
        setIsReading(false);
      }
    };
    utterances.forEach((utterance) => (utterance.onerror = finish));
    end?.addEventListener('end', finish);
    last.current = end;
    setIsReading(true);
    utterances.forEach((utterance) => window.speechSynthesis.speak(utterance));
  }

  return (
    <button
      type="button"
      onClick={() => (isReading ? stop() : read(voice))}
      aria-label={t(isReading ? 'read.stopNamed' : 'read.named', { title })}
      className="ui-button ui-button-secondary"
    >
      {t(isReading ? 'read.stop' : 'read.button')}
    </button>
  );
}

function onVoicesChange(listener: () => void): () => void {
  // Missing in the browsers inside some apps.
  const speech: SpeechSynthesis | undefined = window.speechSynthesis;
  speech?.addEventListener?.('voiceschanged', listener);
  return () => speech?.removeEventListener?.('voiceschanged', listener);
}

function findVoice(locale: Locale): SpeechSynthesisVoice | undefined {
  const speech: SpeechSynthesis | undefined = window.speechSynthesis;
  // Android writes "vi_VN".
  return speech
    ?.getVoices()
    .find(({ lang, localService }) => localService && lang.toLowerCase().startsWith(locale));
}
