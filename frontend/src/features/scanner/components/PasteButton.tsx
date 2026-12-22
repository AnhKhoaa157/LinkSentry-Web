import { useLocale } from '@/lib/i18n/useLocale';

interface Props {
  readonly onPaste: (text: string) => void;
  /** Reading failed: nothing had been copied, or the browser or the person said no. */
  readonly onFail: (reason: 'empty' | 'blocked') => void;
}

/**
 * One tap on a touch screen instead of a long press on the field. The clipboard is read only on
 * that tap, and what it holds is treated like any other pasted text.
 */
export function PasteButton({ onPaste, onFail }: Props) {
  const { t } = useLocale();

  // Missing in some in-app browsers, such as the one a chat app opens links in.
  if (typeof navigator.clipboard?.readText !== 'function') {
    return null;
  }

  async function paste() {
    let text: string;
    try {
      text = await navigator.clipboard.readText();
    } catch {
      onFail('blocked');
      return;
    }
    if (text.trim() === '') {
      onFail('empty');
    } else {
      onPaste(text);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void paste()}
      className="ui-button ui-button-secondary hidden pointer-coarse:inline-flex"
    >
      {t('scanner.paste')}
    </button>
  );
}
