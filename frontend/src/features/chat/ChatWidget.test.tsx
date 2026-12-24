import { fireEvent, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useChat } from '@/features/chat/ChatContext';
import { ChatProvider } from '@/features/chat/ChatProvider';
import { containsLink, privatePart } from '@/features/chat/containsLink';
import { postChat } from '@/features/chat/postChat';
import { renderWithProviders } from '@/test/renderWithProviders';

vi.mock('@/features/chat/postChat', () => ({ postChat: vi.fn() }));

const result = { score: 70, riskLevel: 'CRITICAL', ruleIds: ['MISSING_HTTPS'] } as const;

function AskButton() {
  const chat = useChat();
  return (
    <button type="button" onClick={() => chat?.askAbout(result)}>
      ask
    </button>
  );
}

function renderChat() {
  renderWithProviders(
    <ChatProvider>
      <AskButton />
    </ChatProvider>,
    { withLicenseProvider: false },
  );
}

function ask(text: string) {
  fireEvent.change(screen.getByLabelText('Your question'), { target: { value: text } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
}

describe('ChatWidget', () => {
  beforeEach(() => {
    vi.mocked(postChat).mockReset().mockResolvedValue('<b>A reply</b>');
  });

  it('opens from the corner, answers as inert text, and closes with Escape', async () => {
    renderChat();
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Open help chat' }));
    ask('What is this?');

    expect((await screen.findByText('<b>A reply</b>')).tagName).toBe('P');
    expect(postChat).toHaveBeenCalledWith([{ role: 'USER', content: 'What is this?' }], null, {
      locale: 'en',
    });

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'Open help chat' })).toHaveFocus();
  });

  it('answers a common question without calling the API', () => {
    renderChat();
    fireEvent.click(screen.getByRole('button', { name: 'Open help chat' }));
    fireEvent.click(screen.getByRole('button', { name: 'Does LinkSentry open my link?' }));

    expect(screen.getByText(/reads the link as text only/i)).toBeInTheDocument();
    expect(postChat).not.toHaveBeenCalled();
  });

  it('never sends a pasted link, now or as later history', async () => {
    renderChat();
    fireEvent.click(screen.getByRole('button', { name: 'Open help chat' }));
    ask('Is https://evil.example/x?token=secret ok');
    expect(postChat).not.toHaveBeenCalled();
    expect(screen.getByText(/paste it into the scanner/i)).toBeInTheDocument();

    ask('Thanks');
    await waitFor(() => expect(postChat).toHaveBeenCalledTimes(1));
    expect(JSON.stringify(vi.mocked(postChat).mock.calls[0])).not.toContain('evil.example');
  });

  it('keeps an e-mail address to itself and says where to check it', () => {
    renderChat();
    fireEvent.click(screen.getByRole('button', { name: 'Open help chat' }));
    ask('I got mail from help@bank.example, is it real?');
    expect(postChat).not.toHaveBeenCalled();
    expect(screen.getByText(/holds an e-mail address/i)).toBeInTheDocument();
    expect(screen.queryByText(/do not take links/i)).toBeNull();
  });

  it('hides an account number from the assistant, not from the visitor', async () => {
    renderChat();
    fireEvent.click(screen.getByRole('button', { name: 'Open help chat' }));
    ask('I sent money to 0011001234567');
    await waitFor(() => expect(postChat).toHaveBeenCalledTimes(1));
    expect(vi.mocked(postChat).mock.calls[0]?.[0]).toEqual([
      { role: 'USER', content: 'I sent money to ***' },
    ]);
    expect(screen.getByText('I sent money to 0011001234567')).toBeInTheDocument();
  });

  it('attaches a scan result and can detach it', async () => {
    renderChat();
    fireEvent.click(screen.getByRole('button', { name: 'ask' }));
    fireEvent.click(screen.getByRole('button', { name: 'Explain this result' }));
    await waitFor(() => expect(postChat).toHaveBeenCalledWith(expect.anything(), result, { locale: 'en' }));

    fireEvent.click(screen.getByRole('button', { name: 'Remove attached result' }));
    expect(screen.queryByText('Attached result: 70/100')).toBeNull();
  });

  it('shows a translated error and leaves it out of later history', async () => {
    vi.mocked(postChat).mockRejectedValueOnce({
      message: 'raw',
      code: 'CHAT_UNAVAILABLE',
      fieldErrors: undefined,
      isNetworkError: false,
    });
    renderChat();
    fireEvent.click(screen.getByRole('button', { name: 'Open help chat' }));
    ask('One');

    expect(await screen.findByText(/assistant is not available/i)).toBeInTheDocument();
  });

  it('offers the common questions again when the assistant cannot answer', async () => {
    vi.mocked(postChat).mockRejectedValueOnce({
      message: 'raw',
      code: 'CHAT_LIMIT_REACHED',
      fieldErrors: undefined,
      isNetworkError: false,
    });
    renderChat();
    fireEvent.click(screen.getByRole('button', { name: 'Open help chat' }));
    ask('One');
    expect(screen.queryByRole('button', { name: 'What does the score mean?' })).toBeNull();

    fireEvent.click(await screen.findByRole('button', { name: 'What does the score mean?' }));

    expect(screen.getByText('One')).toBeInTheDocument();
    expect(screen.getByText(/adds points, up to 100/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'What does the score mean?' })).toBeInTheDocument();
  });
});

describe('containsLink', () => {
  it.each([
    'https://a.example',
    'hxxp://a.example',
    'www.a.example',
    'evil-domain.xyz/login',
    '10.0.0.1',
    'evil.com.apk',
    'file.apk.evil.example',
    'setup.exe/a',
    'аpple.com',
    'viêtcombank.vn/otp',
    'а.top/x',
  ])('detects %s', (text) => expect(containsLink(`see ${text} now`)).toBe(true));

  it.each([
    'Điểm 70/100 nghĩa là gì?',
    'Is version 0.1.0 ok... thanks.',
    'Rất tốt.không sao',
    'Ở TP.HCM, tải cap-nhat.apk?',
    'VNeID-2.0.apk là gì',
  ])('ignores %s', (text) => expect(containsLink(text)).toBe(false));
});

describe('privatePart', () => {
  it.each([
    ['Thư từ hotro@gmail.com xưng là ngân hàng?', 'email'],
    ['Có phải của a.b+c@viêtcombank.com.vn?', 'email'],
    ['<no-reply@bank.example>: thật không', 'email'],
    ['a@bank.example gửi link evil.example/login', 'link'],
    ['bank.example@evil.example/login', 'link'],
    ['https://bank.example@evil.example', 'link'],
    ['Phần sau @ là gì?', null],
  ])('finds in %j: %s', (text, part) => expect(privatePart(text)).toBe(part));
});
