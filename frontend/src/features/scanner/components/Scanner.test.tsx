import { act, fireEvent, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Scanner } from '@/features/scanner/components/Scanner';
import { bootstrapDevice, getDeviceStatus } from '@/features/license/api/device';
import { readText } from '@/features/scanner/ocr/readText';
import { hasCamera, QrError, readQrFromCamera, readQrFromImage } from '@/features/scanner/qr/readQr';
import type { DeviceBootstrapResponse } from '@/features/license/schemas/deviceResponse';
import { apiClient } from '@/lib/api/client';
import { markServerAnswered, useServerWakingSince } from '@/lib/api/serverWake';
import { deviceCredentialStorage } from '@/lib/device/deviceCredentialStorage';
import { claimSharedLaunch, hasPendingSharedLaunch, startSharedLaunch } from '@/pwa/sharedLaunch';
import { renderWithProviders } from '@/test/renderWithProviders';
import { HttpError } from '@/lib/api/http';
import { failure } from '@/test/failure';

// Share-target launches are driven per test; by default this is an ordinary page load.
vi.mock('@/pwa/sharedLaunch', () => ({
  hasPendingSharedLaunch: vi.fn(),
  startSharedLaunch: vi.fn(),
  claimSharedLaunch: vi.fn(),
}));

// Whether the server is asleep is driven per test too.
vi.mock('@/lib/api/serverWake', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/api/serverWake')>()),
  useServerWakingSince: vi.fn(),
}));

vi.mock('@/features/scanner/ocr/readText', () => ({ readText: vi.fn() }));

// jsdom has neither a camera nor a canvas; reading itself is covered in readQr.test.ts.
vi.mock('@/features/scanner/qr/readQr', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/scanner/qr/readQr')>()),
  hasCamera: vi.fn(),
  readQrFromCamera: vi.fn(),
  readQrFromImage: vi.fn(),
}));

const SHARED_URL = 'http://login.example.com.security-check.invalid/account';

const HINT_TEXT =
  'One link or several, a whole message, a phone number, or the address an e-mail came from. Only links and domains are sent.';
const NO_LINK_TEXT =
  'No link found. Paste a link such as https://example.com, a whole message that contains one, a phone number, or an e-mail address.';

const urlInput = () => screen.getByLabelText('Link, message or phone number');
const qrImageInput = () => screen.getByLabelText('Choose an image', { selector: 'input' });
const qrImage = () => new File(['pixels'], 'qr.png', { type: 'image/png' });
const analyzeButton = () => screen.getByRole('button', { name: 'Check' });

/**
 * Resolves `aria-describedby` into the text a screen reader would actually
 * announce, failing on a repeated ID or one that points at nothing. Asserting on
 * the rendered text rather than the raw ID list keeps the tests honest if the
 * IDs are ever renamed.
 */
function describedByText(element: HTMLElement): string[] {
  const ids = (element.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);
  expect(new Set(ids).size, 'aria-describedby repeats an ID').toBe(ids.length);

  return ids.map((id) => {
    const target = document.getElementById(id);
    expect(target, `aria-describedby points at missing element #${id}`).not.toBeNull();
    return target?.textContent ?? '';
  });
}

const validScanResponse = {
  data: {
    scanId: '2ce16fb9-d52d-4310-8d45-a4e48f31889e',
    input: 'http://login.example.com.security-check.invalid/account',
    normalized: {
      scheme: 'http',
      host: 'login.example.com.security-check.invalid',
      asciiHost: 'login.example.com.security-check.invalid',
      registrableDomain: 'security-check.invalid',
      port: null,
      path: '/account',
      queryPresent: false,
      fragmentPresent: false,
    },
    score: 25,
    riskLevel: 'MODERATE',
    findings: [
      {
        ruleId: 'MISSING_HTTPS',
        severity: 'LOW',
        points: 5,
        title: 'Connection is not encrypted',
        explanation: 'This link uses HTTP instead of HTTPS.',
        evidence: null,
      },
    ],
    analyzedAt: '2026-08-12T00:00:00Z',
  },
  meta: { engineVersion: '0.1.0' },
};

describe('Scanner', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.mocked(hasPendingSharedLaunch).mockReturnValue(false);
    vi.mocked(startSharedLaunch).mockReturnValue(null);
    vi.mocked(claimSharedLaunch).mockReturnValue(true);
    vi.mocked(useServerWakingSince).mockReturnValue(null);
    vi.mocked(hasCamera).mockReturnValue(true);
  });

  it('points out what stands out in a message without a link, until it is edited', async () => {
    const postSpy = vi.spyOn(apiClient, 'post');
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.type(urlInput(), 'This is Officer Lan, give me your OTP and tell no one about this call');
    await user.click(analyzeButton());

    expect(screen.getByText('It asks for an OTP, a password or a card number.')).toBeVisible();
    expect(screen.getByText(/genuine messages do some of these things too/i)).toBeVisible();
    expect(screen.getByText(/no link to score, but some things in it need a closer look/i)).toBeVisible();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(postSpy).not.toHaveBeenCalled();

    await user.type(urlInput(), '!');
    expect(screen.queryByText('It asks for an OTP, a password or a card number.')).not.toBeInTheDocument();
  });

  it('asks questions about a message in which nothing stands out, instead of calling it an error', async () => {
    const postSpy = vi.spyOn(apiClient, 'post');
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.type(urlInput(), 'Aunt Lan sent me, open the back gate at noon');
    await user.click(analyzeButton());

    expect(screen.getByRole('heading', { name: 'No familiar sign found' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'See common scams' })).toHaveAttribute('href', '/scams');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(urlInput()).toHaveValue('Aunt Lan sent me, open the back gate at noon');
    expect(postSpy).not.toHaveBeenCalled();

    await user.type(urlInput(), '!');
    expect(screen.queryByRole('heading', { name: 'No familiar sign found' })).not.toBeInTheDocument();
  });

  it('scans the link in a QR image and sends nothing but the link', async () => {
    vi.mocked(readQrFromImage).mockResolvedValue(SHARED_URL);
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validScanResponse });
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.upload(qrImageInput(), qrImage());

    expect(await screen.findByText('25')).toBeInTheDocument();
    expect(postSpy).toHaveBeenCalledExactlyOnceWith('/api/v1/scans', { url: SHARED_URL }, expect.anything());
    expect(urlInput()).toHaveValue(SHARED_URL);
    expect(screen.getByText(/this link was read from the QR code/i)).toBeInTheDocument();
  });

  it('scans the address inside a link that Facebook wrapped, and says so', async () => {
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validScanResponse });
    const user = userEvent.setup();
    renderWithProviders(<Scanner />);

    await user.click(urlInput());
    await user.paste(`https://l.facebook.com/l.php?u=${encodeURIComponent(SHARED_URL)}&h=AT0abc`);
    await user.click(analyzeButton());

    expect(await screen.findByText('25')).toBeInTheDocument();
    expect(screen.getByText(/checks the real address inside it/i)).toBeInTheDocument();
    expect(urlInput()).toHaveValue(SHARED_URL);
    expect(postSpy).toHaveBeenCalledExactlyOnceWith('/api/v1/scans', { url: SHARED_URL }, expect.anything());
  });

  it('scans the real address after a name that hides it, and points the name out', async () => {
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validScanResponse });
    const user = userEvent.setup();
    renderWithProviders(<Scanner />);

    await user.click(urlInput());
    await user.paste('https://vietcombank.com.vn@vcb-xacthuc.top/a');
    await user.click(analyzeButton());

    expect(await screen.findByText('25')).toBeInTheDocument();
    expect(screen.getByText(/has a name before “@”/)).toBeInTheDocument();
    expect(postSpy).toHaveBeenCalledExactlyOnceWith(
      '/api/v1/scans',
      { url: 'https://vcb-xacthuc.top/a' },
      expect.anything(),
    );
  });

  it.each(['https://', 'https://example.com:99999/', 'https://[1/'])(
    'spends no scan on %s, which no browser opens',
    async (link) => {
      const postSpy = vi.spyOn(apiClient, 'post');
      const user = userEvent.setup();
      renderWithProviders(<Scanner />);

      await user.click(urlInput());
      await user.paste(link);
      await user.click(analyzeButton());

      expect(await screen.findByRole('alert')).toBeInTheDocument();
      expect(postSpy).not.toHaveBeenCalled();
    },
  );

  it('scans what was copied with one tap, in place of what was there before', async () => {
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validScanResponse });
    const user = userEvent.setup();
    renderWithProviders(<Scanner />);
    const pasteButton = screen.getByRole('button', { name: 'Paste and check' });

    await user.type(urlInput(), 'something old');
    await navigator.clipboard.writeText('   ');
    await user.click(pasteButton);
    expect(await screen.findByText(/no text has been copied yet/i)).toBeInTheDocument();
    expect(urlInput()).toHaveValue('something old');

    vi.spyOn(navigator.clipboard, 'readText').mockRejectedValueOnce(new Error('NotAllowedError'));
    await user.click(pasteButton);
    expect(await screen.findByText(/did not allow reading what you copied/i)).toBeInTheDocument();
    expect(postSpy).not.toHaveBeenCalled();

    await navigator.clipboard.writeText(`Dear customer,\nverify at\n${SHARED_URL}`);
    await user.click(pasteButton);
    expect(await screen.findByText('25')).toBeInTheDocument();
    expect(urlInput()).toHaveValue(SHARED_URL);
    expect(postSpy).toHaveBeenCalledExactlyOnceWith('/api/v1/scans', { url: SHARED_URL }, expect.anything());
  });

  it('offers no one-tap paste where the browser cannot read the clipboard', () => {
    userEvent.setup(); // Brings the clipboard that jsdom lacks, so that it can be taken away.
    vi.spyOn(navigator, 'clipboard', 'get').mockReturnValue(undefined as unknown as Clipboard);
    renderWithProviders(<Scanner />);

    expect(screen.queryByRole('button', { name: 'Paste and check' })).not.toBeInTheDocument();
  });

  it('scans the link in a pasted screenshot, but leaves pasted text alone', async () => {
    vi.mocked(readQrFromImage).mockClear().mockResolvedValue(SHARED_URL);
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validScanResponse });
    const paste = (text: string) =>
      fireEvent.paste(document.body, { clipboardData: { files: [qrImage()], getData: () => text } });
    renderWithProviders(<Scanner />);

    paste('Text that came with a picture of itself');
    expect(readQrFromImage).not.toHaveBeenCalled();

    paste('');
    expect(await screen.findByText('25')).toBeInTheDocument();
    expect(postSpy).toHaveBeenCalledExactlyOnceWith('/api/v1/scans', { url: SHARED_URL }, expect.anything());
  });

  it('explains a transfer code instead of scanning it, and clears the earlier result', async () => {
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validScanResponse });
    const user = userEvent.setup();
    renderWithProviders(<Scanner />);
    await user.type(urlInput(), SHARED_URL);
    await user.click(analyzeButton());
    await screen.findByText('25');
    postSpy.mockClear();
    vi.mocked(readQrFromImage).mockResolvedValue('00020101021138540010A000000727');

    await user.upload(qrImageInput(), qrImage());

    expect(await screen.findByText(/bank transfer or payment code/i)).toBeInTheDocument();
    expect(screen.queryByText('25')).not.toBeInTheDocument();
    expect(urlInput()).toHaveValue('');
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('explains another payment code that was pasted as text', async () => {
    const postSpy = vi.spyOn(apiClient, 'post');
    const user = userEvent.setup();
    renderWithProviders(<Scanner />);
    await user.type(urlInput(), '00020101021226280010shop.example.vn0110123456789');
    await user.click(analyzeButton());

    expect(screen.getByText(/bank transfer or payment code/i)).toBeInTheDocument();
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('scores the sender of a copied mail that holds no link, beside its signs', async () => {
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validScanResponse });
    renderWithProviders(<Scanner />);
    fireEvent.change(urlInput(), {
      target: {
        value:
          'From: Bank <a@vcb-xt.example>\nTo: lan@gmail.com\nVui long gui ma OTP cho nhan vien de xac minh',
      },
    });
    fireEvent.click(analyzeButton());

    await waitFor(() => expect(postSpy).toHaveBeenCalled());
    expect(postSpy.mock.calls[0]?.[1]).toEqual({ url: 'https://vcb-xt.example' });
    expect(await screen.findByText(/it asks for an OTP/i)).toBeInTheDocument();
  });

  it('does not take the name in a mailto link for a trick', async () => {
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validScanResponse });
    const user = userEvent.setup();
    renderWithProviders(<Scanner />);
    await user.type(urlInput(), 'mailto:a@vcb-xt.example?subject=Hi');
    await user.click(analyzeButton());

    await waitFor(() => expect(postSpy).toHaveBeenCalled());
    expect(postSpy.mock.calls[0]?.[1]).toMatchObject({ url: 'https://vcb-xt.example' });
    expect(screen.queryByText(/name (?:placed )?(?:in front of|before)/i)).not.toBeInTheDocument();
  });

  it('says when a QR code holds no link', async () => {
    vi.mocked(readQrFromImage).mockResolvedValue('WIFI:S:quancafe.vn;T:WPA;P:12345678;;');
    const postSpy = vi.spyOn(apiClient, 'post');
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.upload(qrImageInput(), qrImage());

    expect(
      await screen.findByRole('heading', { name: 'This code joins the Wi-Fi network “quancafe.vn”.' }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/12345678/)).not.toBeInTheDocument();
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('leads to the story that a message without a telling sign is about', () => {
    renderWithProviders(<Scanner />);
    fireEvent.change(urlInput(), {
      target: { value: 'Hồ sơ vay của anh đã duyệt, anh nộp 10 phần trăm để bên em sửa số tài khoản' },
    });
    fireEvent.click(analyzeButton());

    expect(screen.getByRole('link', { name: /read about this scam/i })).toHaveAttribute(
      'href',
      '/scams#loan',
    );
  });

  it('warns about a QR code that signs in to an account', async () => {
    vi.mocked(readQrFromImage).mockResolvedValue('tg://login?token=AQIDBAUGBwgJ');
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.upload(qrImageInput(), qrImage());

    expect(
      await screen.findByRole('heading', { name: 'This is a code to sign in to an account.' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Read about this scam' })).toHaveAttribute(
      'href',
      '/scams#qrlogin',
    );
  });

  it.each([
    'Đây là Agribank, bác đọc mã OTP vừa gửi về máy cho cháu gia hạn thẻ',
    'Bên Agribank nhắn chị ghé làm lại giấy tờ thẻ giúp em nha',
  ])('gives the hotline of the bank that "%s" names', async (text) => {
    const postSpy = vi.spyOn(apiClient, 'post');
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.type(screen.getByLabelText(/^Link, message/), text);
    await user.click(screen.getByRole('button', { name: 'Check' }));

    expect(await screen.findByRole('heading', { name: 'Want to ask whoever it names?' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '1900 55 88 18' })).toHaveAttribute('href', 'tel:1900558818');
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('checks the words of a picture without a QR code', async () => {
    vi.mocked(readQrFromImage).mockRejectedValueOnce(new QrError('noCode'));
    vi.mocked(readText).mockResolvedValueOnce(`Vietcombank thông báo, vào ${SHARED_URL} ngay 09:41`);
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validScanResponse });
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.upload(qrImageInput(), qrImage());

    expect(await screen.findByText('25')).toBeInTheDocument();
    expect(screen.getByText(/read from the picture and may have a few wrong characters/i)).toBeVisible();
    expect(postSpy).toHaveBeenCalledExactlyOnceWith('/api/v1/scans', { url: SHARED_URL }, expect.anything());
  });

  it.each([
    ['4111 1111 1111 1111', /number of a bank card/, '/help#typed'],
    ['19036512345678', /bank account or an ID number/, '/pay'],
    ['482913', /looks like an OTP/, '/help#typed'],
  ])('never offers to search the web for %s, which is private', async (digits, what, more) => {
    const user = userEvent.setup();
    renderWithProviders(<Scanner />);

    await user.type(urlInput(), digits);
    await user.click(screen.getByRole('button', { name: 'Check' }));

    const result = within(await screen.findByRole('region', { name: digits.replaceAll(' ', '') }));
    expect(result.getByText(what)).toBeVisible();
    expect(result.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([more]);
  });

  it('explains a phone number on the spot, without sending it', async () => {
    const postSpy = vi.spyOn(apiClient, 'post');
    const user = userEvent.setup();
    renderWithProviders(<Scanner />);

    await user.type(urlInput(), '+855 12 345 678');
    await user.click(analyzeButton());

    expect(screen.getByText('This is a foreign number (Cambodia).')).toBeVisible();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(postSpy).not.toHaveBeenCalled();

    await user.type(urlInput(), '9');
    expect(screen.queryByText('This is a foreign number (Cambodia).')).not.toBeInTheDocument();
  });

  it('names who publishes a hotline, and says that a call from it can be faked', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Scanner />);

    await user.type(urlInput(), '1900 54 54 13');
    await user.click(analyzeButton());

    expect(screen.getByText(/Vietcombank publishes this number.*can be faked/)).toBeVisible();
  });

  it('names the owner of a short hotline without calling the number unusual', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Scanner />);

    await user.type(urlInput(), '1558');
    await user.click(analyzeButton());

    expect(screen.getByText(/EVN publishes this number/)).toBeVisible();
    expect(screen.queryByText(/does not look like/)).not.toBeInTheDocument();
  });

  it('says why an image could not be read, until the next try', async () => {
    vi.mocked(readQrFromImage).mockRejectedValueOnce(new QrError('noCode'));
    vi.mocked(readText).mockResolvedValueOnce('');
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.upload(qrImageInput(), qrImage());
    expect(await screen.findByRole('alert')).toHaveTextContent(/no QR code or words could be read/i);

    vi.mocked(readQrFromImage).mockResolvedValue('Ban so 12');
    await user.upload(qrImageInput(), qrImage());
    expect(await screen.findByRole('heading', { name: /only text, and no web link/i })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('turns the camera off once a code is read', async () => {
    let signal: AbortSignal | undefined;
    vi.mocked(readQrFromCamera).mockImplementation((_video, given) => {
      signal = given;
      return Promise.resolve(SHARED_URL);
    });
    vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validScanResponse });
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.click(screen.getByRole('button', { name: 'Use the camera' }));

    expect(await screen.findByText('25')).toBeInTheDocument();
    expect(signal?.aborted).toBe(true);
    expect(screen.getByRole('button', { name: 'Use the camera' })).toBeInTheDocument();
  });

  it('turns the camera off on request, when the page is hidden and when it is left', async () => {
    const signals: AbortSignal[] = [];
    vi.mocked(readQrFromCamera).mockImplementation((_video, signal) => {
      signals.push(signal);
      return new Promise(() => undefined);
    });
    const user = userEvent.setup();
    const { unmount } = renderWithProviders(<Scanner />);

    await user.click(screen.getByRole('button', { name: 'Use the camera' }));
    expect(screen.getByText(/point the camera at the QR code/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Turn off the camera' }));
    expect(signals[0]?.aborted).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Use the camera' }));
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    act(() => void document.dispatchEvent(new Event('visibilitychange')));
    expect(signals[1]?.aborted).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Use the camera' }));
    expect(signals[2]?.aborted).toBe(false);
    unmount();
    expect(signals[2]?.aborted).toBe(true);
  });

  it('offers only images where the browser has no camera access', () => {
    vi.mocked(hasCamera).mockReturnValue(false);

    renderWithProviders(<Scanner />);

    expect(screen.queryByRole('button', { name: 'Use the camera' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Choose an image' })).toBeInTheDocument();
  });

  it('fills in and scans a link shared from the share sheet', async () => {
    vi.mocked(hasPendingSharedLaunch).mockReturnValue(true);
    vi.mocked(startSharedLaunch).mockReturnValue(Promise.resolve({ kind: 'text', text: SHARED_URL }));
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validScanResponse });

    renderWithProviders(<Scanner />);

    expect(await screen.findByText('25')).toBeInTheDocument();
    expect(postSpy).toHaveBeenCalledOnce();
    expect(postSpy).toHaveBeenCalledWith('/api/v1/scans', { url: SHARED_URL }, expect.anything());
    expect(urlInput()).toHaveValue(SHARED_URL);
    expect(screen.queryByText('Receiving what you shared…')).not.toBeInTheDocument();
  });

  it('shows a notice while the shared link is on its way', () => {
    vi.mocked(hasPendingSharedLaunch).mockReturnValue(true);
    vi.mocked(startSharedLaunch).mockReturnValue(new Promise(() => undefined));

    renderWithProviders(<Scanner />);

    expect(screen.getByText('Receiving what you shared…')).toBeInTheDocument();
  });

  it('asks the user to paste when the share was empty, without calling the API', async () => {
    vi.mocked(hasPendingSharedLaunch).mockReturnValue(true);
    vi.mocked(startSharedLaunch).mockReturnValue(Promise.resolve({ kind: 'missing' }));
    const postSpy = vi.spyOn(apiClient, 'post');
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);

    const notice = 'Nothing came through from what you shared. Paste it below instead.';
    expect(await screen.findByText(notice)).toBeInTheDocument();
    expect(postSpy).not.toHaveBeenCalled();

    await user.type(urlInput(), 'h');
    expect(screen.queryByText(notice)).not.toBeInTheDocument();
  });

  it('never scans a shared link that another mount already claimed', async () => {
    vi.mocked(hasPendingSharedLaunch).mockReturnValue(true);
    vi.mocked(startSharedLaunch).mockReturnValue(Promise.resolve({ kind: 'text', text: SHARED_URL }));
    vi.mocked(claimSharedLaunch).mockReturnValue(false);
    const postSpy = vi.spyOn(apiClient, 'post');

    renderWithProviders(<Scanner />);

    await waitFor(() => expect(claimSharedLaunch).toHaveBeenCalled());
    expect(postSpy).not.toHaveBeenCalled();
    expect(urlInput()).toHaveValue('');
  });

  it('describes the URL input with only the hint while nothing has failed', () => {
    renderWithProviders(<Scanner />);

    expect(urlInput()).toHaveAttribute('aria-invalid', 'false');
    expect(describedByText(urlInput())).toEqual([HINT_TEXT]);
  });

  it('shows the analysis result after a successful scan', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validScanResponse });
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.type(urlInput(), 'http://login.example.com.security-check.invalid/account');
    await user.click(analyzeButton());

    expect(await screen.findByText('25')).toBeInTheDocument();
    expect(screen.getByText('Moderate risk')).toBeInTheDocument();
    expect(screen.getByText('Connection is not encrypted')).toBeInTheDocument();
    expect(screen.getAllByText('security-check.invalid')).toHaveLength(2);
    expect(screen.queryByRole('link', { name: /open your private result/i })).not.toBeInTheDocument();
    const licenseLink = screen.getByRole('link', { name: /see the license types/i });
    expect(licenseLink).toHaveAttribute('href', '/license');
    // A trial scan exposes only the license route, never a URL-derived target.
    expect(licenseLink.getAttribute('href')).not.toMatch(/login|example|security-check|http/i);

    // A success is not a field error: the input stays valid and plainly described.
    expect(urlInput()).toHaveAttribute('aria-invalid', 'false');
    expect(describedByText(urlInput())).toEqual([HINT_TEXT]);
  });

  it('shows a private result link only for a licensed device', async () => {
    await deviceCredentialStorage.set('licensed-device-credential');
    vi.mocked(getDeviceStatus).mockResolvedValue({
      state: 'LICENSED',
      activationCode: 'AAAA-BBBB',
      licenseExpiresAt: null,
    });
    vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validScanResponse });
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.type(urlInput(), 'https://example.com/account');
    await user.click(analyzeButton());

    const privateLink = await screen.findByRole('link', { name: /open your private result/i });
    expect(privateLink).toHaveAttribute('href', '/scans/2ce16fb9-d52d-4310-8d45-a4e48f31889e');
    expect(document.body).not.toHaveTextContent('licensed-device-credential');
  });

  it('renders the analysed URL as inert text, never as a target or markup', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validScanResponse });
    const user = userEvent.setup();

    const { container } = renderWithProviders(<Scanner />);
    await user.type(urlInput(), 'http://login.example.com.security-check.invalid/account');
    await user.click(analyzeButton());

    const analysed = await screen.findByText('http://login.example.com.security-check.invalid/account', {
      selector: 'p',
    });
    expect(analysed.tagName).toBe('P');
    expect(analysed).not.toHaveAttribute('href');
    // Text and places to wrap only: nothing in the redacted value became live markup.
    expect(analysed.innerHTML.replaceAll('<wbr>', '')).toBe(
      'http://login.example.com.security-check.invalid/account',
    );

    expect(container.querySelector('iframe')).toBeNull();
    for (const anchor of Array.from(container.querySelectorAll('a'))) {
      expect(anchor.getAttribute('href')).not.toMatch(/security-check|login\.example/i);
    }

    // The result region stays a polite live region, not an assertive alert.
    expect(analysed.closest('[aria-live="polite"]')).not.toBeNull();
  });

  it('rejects text without a link client-side, without calling the API', async () => {
    const postSpy = vi.spyOn(apiClient, 'post');
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.type(urlInput(), 'not-a-url');
    await user.click(analyzeButton());

    expect(await screen.findByRole('alert')).toHaveTextContent(NO_LINK_TEXT);
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('shows the official domain when only a name is typed, without calling the API', async () => {
    const postSpy = vi.spyOn(apiClient, 'post');
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.type(urlInput(), 'ngân hàng Vietcombank');
    await user.click(analyzeButton());

    expect(await screen.findByRole('button', { name: 'Copy vietcombank.com.vn' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See all official domains' })).toHaveAttribute(
      'href',
      '/official',
    );
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('focuses and marks the URL input invalid when client validation fails', async () => {
    vi.spyOn(apiClient, 'post');
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.type(urlInput(), 'not-a-url');
    // Submitting by button click parks focus on the button, so focus landing back
    // on the input can only be the component moving it.
    await user.click(analyzeButton());

    expect(urlInput()).toHaveFocus();
    expect(urlInput()).toHaveAttribute('aria-invalid', 'true');
    expect(describedByText(urlInput())).toEqual([HINT_TEXT, NO_LINK_TEXT]);
  });

  it('shows the backend message and field error for a 400 INVALID_URL response', async () => {
    vi.spyOn(apiClient, 'post').mockRejectedValue(
      failure(400, {
        code: 'INVALID_URL',
        message: 'This is not a web link (http or https).',
        fieldErrors: { url: 'Enter a valid HTTP or HTTPS URL.' },
        traceId: 'trace-1',
      }),
    );
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.type(urlInput(), 'https://example.com');
    await user.click(analyzeButton());

    expect(await screen.findByText('This is not a web link (http or https).')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid HTTP or HTTPS URL.')).toBeInTheDocument();

    // A server-reported `url` error is a field error: same ARIA and focus
    // treatment as a client-side one, so the actionable control is reachable.
    await waitFor(() => expect(urlInput()).toHaveFocus());
    expect(urlInput()).toHaveAttribute('aria-invalid', 'true');
    expect(describedByText(urlInput())).toEqual([HINT_TEXT, 'Enter a valid HTTP or HTTPS URL.']);
  });

  it('clears the field error as the user edits and does not re-grab focus afterwards', async () => {
    vi.spyOn(apiClient, 'post').mockRejectedValue(
      failure(400, {
        code: 'VALIDATION_ERROR',
        message: 'The request contains invalid values.',
        fieldErrors: { url: 'Enter a valid HTTP or HTTPS URL.' },
      }),
    );
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.type(urlInput(), 'https://example.com');
    await user.click(analyzeButton());
    await waitFor(() => expect(urlInput()).toHaveAttribute('aria-invalid', 'true'));

    await user.clear(urlInput());
    await user.type(urlInput(), 'https://example.org');

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(urlInput()).toHaveAttribute('aria-invalid', 'false');
    expect(describedByText(urlInput())).toEqual([HINT_TEXT]);

    // Leaving the field must stick: no stale error re-runs the focus handler.
    await user.tab();
    expect(analyzeButton()).toHaveFocus();
  });

  it('shows scanner-specific rate-limit copy in an alert, then recovers on retry', async () => {
    const postSpy = vi
      .spyOn(apiClient, 'post')
      .mockRejectedValueOnce(
        failure(429, {
          code: 'RATE_LIMITED',
          message: 'Too many requests. Please slow down and try again shortly.',
          traceId: 'trace-429',
        }),
      )
      .mockResolvedValueOnce({ data: validScanResponse });
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.type(urlInput(), 'http://login.example.com.security-check.invalid/account');
    await user.click(analyzeButton());

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Too many scan requests. Wait a moment before trying again.');
    // No countdown, no seconds, no quota: the backend publishes none of it.
    expect(alert).not.toHaveTextContent(/\d+\s*(second|minute|s\b)/i);
    // A quota failure says nothing about the URL, so the field stays valid.
    expect(urlInput()).toHaveAttribute('aria-invalid', 'false');
    expect(describedByText(urlInput())).toEqual([HINT_TEXT]);

    // Recovery: retrying (without needing to edit the URL) clears the error and
    // renders the normal result, exactly as a successful first attempt would.
    await user.click(analyzeButton());

    expect(await screen.findByText('25')).toBeInTheDocument();
    expect(
      screen.queryByText('Too many scan requests. Wait a moment before trying again.'),
    ).not.toBeInTheDocument();
    expect(postSpy).toHaveBeenCalledTimes(2);
  });

  it('shows a distinct message and a safe license link for an exhausted trial', async () => {
    vi.spyOn(apiClient, 'post').mockRejectedValue(
      failure(429, {
        code: 'ANONYMOUS_TRIAL_EXHAUSTED',
        message: 'Request a license to continue scanning.',
        traceId: 'trace-trial',
      }),
    );
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.type(urlInput(), 'http://login.example.com.security-check.invalid/account');
    await user.click(analyzeButton());

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/free trial scan allowance is used up/i);
    expect(alert).toHaveTextContent(/license/i);
    // No countdown, no reset time, no remaining count, no IP explanation: the
    // backend publishes none of it and the UI must never invent one.
    expect(alert).not.toHaveTextContent(/\d+\s*(second|minute|hour|s\b)/i);
    expect(alert).not.toHaveTextContent(/remaining|reset|quota|address|ip\b/i);

    const licenseLink = screen.getByRole('link', { name: /see the license types/i });
    expect(licenseLink).toHaveAttribute('href', '/license');
    // The link must never carry the submitted URL or any address.
    expect(licenseLink.getAttribute('href')).not.toMatch(/login|example|security-check|http/i);

    // A quota failure says nothing about the URL, so the field stays valid.
    expect(urlInput()).toHaveAttribute('aria-invalid', 'false');
    expect(describedByText(urlInput())).toEqual([HINT_TEXT]);
  });

  it('shows a generic message for a 500 response without leaking detail or blaming the field', async () => {
    vi.spyOn(apiClient, 'post').mockRejectedValue(
      failure(500, {
        code: 'INTERNAL_ERROR',
        message: 'The request could not be completed. Please try again later.',
        traceId: 'trace-2',
      }),
    );
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.type(urlInput(), 'https://example.com');
    await user.click(analyzeButton());

    expect(
      await screen.findByText('The request could not be completed. Please try again later.'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/trace-2/)).not.toBeInTheDocument();

    // A server fault is not the user's input problem: no invalid marking, and no
    // focus yanked away from the control the user was actually on.
    expect(urlInput()).toHaveAttribute('aria-invalid', 'false');
    expect(describedByText(urlInput())).toEqual([HINT_TEXT]);
    expect(analyzeButton()).toHaveFocus();
  });

  it('keeps the URL field valid when the request never reaches the server', async () => {
    vi.spyOn(apiClient, 'post').mockRejectedValue(new HttpError());
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.type(urlInput(), 'https://example.com');
    await user.click(analyzeButton());

    expect(await screen.findByRole('alert')).toHaveTextContent(/could not reach the linksentry server/i);
    expect(urlInput()).toHaveAttribute('aria-invalid', 'false');
    expect(describedByText(urlInput())).toEqual([HINT_TEXT]);
    expect(analyzeButton()).toHaveFocus();
  });

  it('treats a response that does not match the contract as a failure', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValue({ data: { unexpected: true } });
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.type(urlInput(), 'https://example.com');
    await user.click(analyzeButton());

    await waitFor(() => {
      expect(screen.getByText('Something went wrong. Please try again.')).toBeInTheDocument();
    });
    expect(urlInput()).toHaveAttribute('aria-invalid', 'false');
    expect(describedByText(urlInput())).toEqual([HINT_TEXT]);
  });

  it('submits on Enter, but not while a word is being composed or for a new line', async () => {
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validScanResponse });
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.type(urlInput(), 'https://example.com');
    fireEvent.keyDown(urlInput(), { key: 'Enter', isComposing: true });
    fireEvent.keyDown(urlInput(), { key: 'Enter', shiftKey: true });
    expect(postSpy).not.toHaveBeenCalled();

    await user.keyboard('{Enter}');
    expect(await screen.findByText('25')).toBeInTheDocument();
    expect(postSpy).toHaveBeenCalledOnce();
  });

  it('finds the link in a pasted message, sends nothing but the link, and says so', async () => {
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validScanResponse });
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.click(urlInput());
    await user.paste('VCB: TK 0071000 cua quy khach bi khoa. Truy cap vcb-xacthuc.top/a de mo khoa.\n');
    await user.click(analyzeButton());

    expect(await screen.findByText('25')).toBeInTheDocument();
    expect(postSpy).toHaveBeenCalledOnce();
    expect(postSpy.mock.calls[0]?.[1]).toEqual({ url: 'https://vcb-xacthuc.top/a' });
    expect(urlInput()).toHaveValue('https://vcb-xacthuc.top/a');
    expect(screen.getByText(/only the link is sent; the rest never leaves your device/i)).toBeInTheDocument();
  });

  it('never picks one of several links: it lists them all to be ticked', async () => {
    const postSpy = vi.spyOn(apiClient, 'post');
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.click(urlInput());
    await user.paste('Vietcombank (https://vietcombank.com.vn): xac minh tai vcb-xacthuc.top/a');
    await user.click(analyzeButton());

    expect(screen.getByText(/your message has 2 links/i)).toHaveFocus();
    expect(screen.getByRole('checkbox', { name: 'https://vietcombank.com.vn' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'https://vcb-xacthuc.top/a' })).toBeChecked();
    expect(postSpy).not.toHaveBeenCalled();

    await user.type(urlInput(), '!');
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('brings an error, then the result, into view', async () => {
    vi.spyOn(apiClient, 'post')
      .mockRejectedValueOnce(new HttpError())
      .mockResolvedValueOnce({ data: validScanResponse });
    const user = userEvent.setup();

    renderWithProviders(<Scanner />);
    await user.type(urlInput(), 'https://example.com');
    await user.click(analyzeButton());
    const alert = await screen.findByRole('alert');
    const scrollIntoView = vi.mocked(Element.prototype.scrollIntoView);
    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ block: 'nearest' });
    expect(scrollIntoView.mock.contexts).toEqual([alert]);

    await user.click(analyzeButton());
    const score = await screen.findByText('25');
    expect(scrollIntoView).toHaveBeenCalledTimes(2);
    expect(scrollIntoView.mock.contexts[1]).toContainElement(score);
  });

  describe('while the server is asleep', () => {
    /** Starts a scan that has to wait for the installation, and returns how to end that wait. */
    async function submitWhileAsleep() {
      let wake: ((response: DeviceBootstrapResponse) => void) | undefined;
      vi.mocked(bootstrapDevice).mockReturnValueOnce(
        new Promise((resolve) => {
          wake = resolve;
        }),
      );
      vi.mocked(useServerWakingSince).mockReturnValue(Date.now());
      const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: validScanResponse });
      const user = userEvent.setup();
      const view = renderWithProviders(<Scanner />);
      await user.type(urlInput(), 'https://example.com');
      await user.click(analyzeButton());

      return {
        postSpy,
        user,
        view,
        wakeServer: () =>
          act(async () => {
            vi.mocked(useServerWakingSince).mockReturnValue(null);
            wake?.({ deviceId: 'device-1', activationCode: 'AAAA-BBBB', credential: 'credential-1' });
          }),
      };
    }

    it('accepts a scan, says that it is waiting, and runs it once the server is up', async () => {
      const { postSpy, wakeServer } = await submitWhileAsleep();

      const waitingButton = screen.getByRole('button', { name: 'Waiting for the server…' });
      expect(waitingButton).toHaveAttribute('aria-disabled', 'true');
      expect(waitingButton).toHaveFocus();
      expect(screen.getByText('Your link will be scanned as soon as the server is ready.')).toBeVisible();
      expect(postSpy).not.toHaveBeenCalled();

      await wakeServer();
      expect(await screen.findByText('25')).toBeInTheDocument();
      expect(postSpy).toHaveBeenCalledOnce();
      expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument();
    });

    it.each<[string, (setup: Awaited<ReturnType<typeof submitWhileAsleep>>) => Promise<void> | void]>([
      ['the visitor cancels it', ({ user }) => user.click(screen.getByRole('button', { name: 'Cancel' }))],
      ['the link is edited', ({ user }) => user.type(urlInput(), '/other')],
      ['the visitor leaves the page', ({ view }) => view.unmount()],
    ])('drops the waiting scan when %s', async (_, drop) => {
      const setup = await submitWhileAsleep();
      // From here on, use the real client, which does not send an aborted request.
      setup.postSpy.mockRestore();
      const send = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('sent'));
      markServerAnswered();

      await drop(setup);
      await setup.wakeServer();

      expect(send).not.toHaveBeenCalled();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });
});
