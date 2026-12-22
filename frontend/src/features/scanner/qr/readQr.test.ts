import encodeQR from 'qr';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { loadQrDecoder, readQrFromCamera, readQrFromImage } from '@/features/scanner/qr/readQr';

const LINK = 'https://vcb-rewards.com/xac-thuc?ma=8237482374';

/** Draws a code the way a screenshot would hold it: black squares on a white margin. */
function picture(text: string, { scale = 4, inverted = false } = {}) {
  const code = encodeQR(text, 'raw', { border: 4 });
  const side = code.length * scale;
  const data = new Uint8ClampedArray(side * side * 4).fill(255);
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const dark = code[Math.floor(y / scale)]?.[Math.floor(x / scale)] === true;
      data.fill(dark !== inverted ? 0 : 255, (y * side + x) * 4, (y * side + x) * 4 + 3);
    }
  }
  return { width: side, height: side, data };
}

const blank = { width: 200, height: 200, data: new Uint8ClampedArray(200 * 200 * 4).fill(255) };

/** jsdom has no canvas: this one gives back prepared pixels, one picture per read. */
function stubCanvas(pictures: (typeof blank)[]) {
  const sizes: number[][] = [];
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (this: HTMLCanvasElement) {
    sizes.push([this.width, this.height]);
    return {
      fillRect: vi.fn(),
      drawImage: vi.fn(),
      getImageData: () => pictures.shift() ?? blank,
    } as unknown as RenderingContext;
  } as typeof HTMLCanvasElement.prototype.getContext);
  return sizes;
}

function stubImage(width: number, height: number) {
  const close = vi.fn();
  vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue({ width, height, close }));
  return close;
}

function stubCamera(getUserMedia: () => Promise<unknown>) {
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } });
}

function stubStream() {
  const track = Object.assign(new EventTarget(), { stop: vi.fn() });
  return { track, stream: { getTracks: () => [track] } };
}

function videoElement() {
  const video = document.createElement('video');
  Object.defineProperty(video, 'videoWidth', { value: 1280 });
  Object.defineProperty(video, 'videoHeight', { value: 720 });
  Object.defineProperty(video, 'srcObject', { value: null, writable: true });
  video.play = vi.fn().mockResolvedValue(undefined);
  return video;
}

afterEach(() => vi.restoreAllMocks());

describe('loadQrDecoder', () => {
  it('reads ordinary and light-on-dark codes, and finds nothing in a blank picture', async () => {
    const decode = await loadQrDecoder();

    expect(decode(picture(LINK))).toBe(LINK);
    expect(decode(picture(LINK, { inverted: true }))).toBe(LINK);
    expect(decode(blank)).toBeNull();
  });
});

describe('readQrFromImage', () => {
  it('reads a photo again with more detail when the code is a small part of it', async () => {
    const close = stubImage(4032, 3024);
    const sizes = stubCanvas([blank, picture(LINK)]);

    await expect(readQrFromImage(new Blob())).resolves.toBe(LINK);
    expect(sizes).toEqual([
      [1200, 900],
      [4000, 3000],
    ]);
    expect(close).toHaveBeenCalledOnce();
  });

  it('never asks for more pixels than a phone can hold', async () => {
    stubImage(9000, 9000);
    const sizes = stubCanvas([]);

    await expect(readQrFromImage(new Blob())).rejects.toMatchObject({ failure: 'noCode' });
    expect(sizes.at(-1)).toEqual([4000, 4000]);
  });

  it('reads a small picture once, at its own size', async () => {
    stubImage(300, 200);
    const sizes = stubCanvas([]);

    await expect(readQrFromImage(new Blob())).rejects.toMatchObject({ failure: 'noCode' });
    expect(sizes).toEqual([[300, 200]]);
  });

  it('says so when the file is not a picture', async () => {
    vi.stubGlobal('createImageBitmap', vi.fn().mockRejectedValue(new Error('InvalidStateError')));

    await expect(readQrFromImage(new Blob())).rejects.toMatchObject({ failure: 'badImage' });
  });
});

describe('readQrFromCamera', () => {
  it('keeps looking until a frame holds a code', async () => {
    const { stream } = stubStream();
    stubCamera(() => Promise.resolve(stream));
    stubCanvas([blank, blank, picture(LINK)]);
    const video = videoElement();

    await expect(readQrFromCamera(video, new AbortController().signal)).resolves.toBe(LINK);
    expect(video.srcObject).toBe(stream);
  });

  it('turns the camera off when it is stopped', async () => {
    const { stream, track } = stubStream();
    stubCamera(() => Promise.resolve(stream));
    stubCanvas([]);
    const session = new AbortController();
    const reading = readQrFromCamera(videoElement(), session.signal);
    await vi.waitFor(() => expect(HTMLCanvasElement.prototype.getContext).toHaveBeenCalled());

    session.abort();

    await expect(reading).resolves.toBeNull();
    expect(track.stop).toHaveBeenCalledOnce();
  });

  it('turns the camera off when permission comes only after the visitor gave up', async () => {
    const { stream, track } = stubStream();
    let allow: (value: unknown) => void = () => undefined;
    stubCamera(() => new Promise((resolve) => (allow = resolve)));
    const session = new AbortController();
    const reading = readQrFromCamera(videoElement(), session.signal);

    session.abort();
    allow(stream);

    await expect(reading).resolves.toBeNull();
    expect(track.stop).toHaveBeenCalledOnce();
  });

  it('reports a camera that goes away', async () => {
    const { stream, track } = stubStream();
    stubCamera(() => Promise.resolve(stream));
    stubCanvas([]);
    const reading = readQrFromCamera(videoElement(), new AbortController().signal);
    await vi.waitFor(() => expect(HTMLCanvasElement.prototype.getContext).toHaveBeenCalled());

    track.dispatchEvent(new Event('ended'));

    await expect(reading).rejects.toMatchObject({ failure: 'camera' });
  });

  it.each([
    ['NotAllowedError', 'denied'],
    ['NotFoundError', 'noCamera'],
    ['NotReadableError', 'camera'],
  ])('explains %s', async (name, failure) => {
    stubCamera(() => Promise.reject(new DOMException('', name)));

    await expect(readQrFromCamera(videoElement(), new AbortController().signal)).rejects.toMatchObject({
      failure,
    });
  });
});
