import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ReadAloud } from '@/components/ui/ReadAloud';
import { LocaleProvider } from '@/lib/i18n/LocaleProvider';

class Utterance extends EventTarget {
  voice = null;
  lang = '';
  rate = 1;
  onerror: (() => void) | null = null;
  readonly text: string;
  constructor(text: string) {
    super();
    this.text = text;
  }
}

/** Speech as browsers have it: cancelling reports an error to every part still waiting. */
class Speech extends EventTarget {
  waiting: Utterance[] = [];
  voices: Array<{ lang: string; localService: boolean }>;
  constructor(...voices: Array<{ lang: string; localService: boolean }>) {
    super();
    this.voices = voices;
  }
  getVoices = () => this.voices;
  speak = (utterance: Utterance) => void this.waiting.push(utterance);
  cancel = vi.fn(() => {
    const cancelled = this.waiting;
    this.waiting = [];
    cancelled.forEach((utterance) => utterance.onerror?.());
  });
}

function setUp(speech: Speech | undefined) {
  vi.stubGlobal('speechSynthesis', speech);
  vi.stubGlobal('SpeechSynthesisUtterance', Utterance);
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['vi-VN']);
  return render(
    <LocaleProvider>
      <ReadAloud title="Đã chuyển tiền" lines={['Dừng lại.', 'Gọi ngân hàng.']} />
      <ReadAloud title="Mới mở link" lines={['Đóng trang đó.']} />
    </LocaleProvider>,
  );
}

const LOCAL = { lang: 'vi_VN', localService: true };

describe('ReadAloud', () => {
  afterEach(() => {
    // First, because leaving the page stops the voice.
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each([
    ['no speech at all', undefined],
    ['no voice for the language', new Speech({ lang: 'fr-FR', localService: true })],
    ['only a voice that sends the text away', new Speech({ lang: 'vi-VN', localService: false })],
  ])('shows nothing where there is %s', (_name, speech) => {
    setUp(speech);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('appears when the browser has loaded its voices', () => {
    const speech = new Speech();
    setUp(speech);
    speech.voices = [LOCAL];

    act(() => void speech.dispatchEvent(new Event('voiceschanged')));

    expect(screen.getAllByRole('button')).toHaveLength(2);
  });

  it('reads the title and each line, and offers to stop until the last one ends', async () => {
    const speech = new Speech(LOCAL);
    setUp(speech);

    await userEvent.click(screen.getByRole('button', { name: 'Đọc to: Đã chuyển tiền' }));

    expect(speech.waiting.map(({ text }) => text)).toEqual(['Đã chuyển tiền', 'Dừng lại.', 'Gọi ngân hàng.']);
    expect(screen.getByRole('button', { name: 'Dừng đọc: Đã chuyển tiền' })).toBeInTheDocument();

    act(() => void speech.waiting.at(-1)?.dispatchEvent(new Event('end')));

    expect(screen.queryByRole('button', { name: /Dừng đọc/ })).not.toBeInTheDocument();
  });

  it('reads one part at a time', async () => {
    const speech = new Speech(LOCAL);
    setUp(speech);

    await userEvent.click(screen.getByRole('button', { name: 'Đọc to: Đã chuyển tiền' }));
    await userEvent.click(screen.getByRole('button', { name: 'Đọc to: Mới mở link' }));

    expect(speech.waiting.map(({ text }) => text)).toEqual(['Mới mở link', 'Đóng trang đó.']);
    expect(screen.getAllByRole('button', { name: /Dừng đọc/ })).toHaveLength(1);
  });

  it('falls silent when asked to and when its page is left', async () => {
    const speech = new Speech(LOCAL);
    const { unmount } = setUp(speech);

    await userEvent.click(screen.getByRole('button', { name: 'Đọc to: Mới mở link' }));
    await userEvent.click(screen.getByRole('button', { name: 'Dừng đọc: Mới mở link' }));
    expect(speech.waiting).toEqual([]);

    await userEvent.click(screen.getByRole('button', { name: 'Đọc to: Mới mở link' }));
    unmount();
    expect(speech.waiting).toEqual([]);
  });
});
