/**
 * Reads QR codes in the browser. Neither the camera picture nor a chosen image is ever sent
 * anywhere; only the text inside the code leaves this module.
 */

export type QrFailure = 'load' | 'denied' | 'noCamera' | 'camera' | 'badImage' | 'noCode';

export class QrError extends Error {
  readonly failure: QrFailure;

  constructor(failure: QrFailure) {
    super(failure);
    this.name = 'QrError';
    this.failure = failure;
  }
}

/** Finds a code in the pixels of one picture; `null` when there is none that can be read. */
export type QrDecoder = (picture: Pick<ImageData, 'width' | 'height' | 'data'>) => string | null;

/** Longest side of a camera frame when it is read: enough detail, and still quick on a phone. */
const FRAME_SIDE = 960;

/** A photo is read small first, then with more detail in case the code is a small part of it. */
const IMAGE_SIDES = [1200, 4000];

/** iOS gives back an empty canvas above this many pixels. */
const MAX_PIXELS = 16_000_000;

const FRAME_PAUSE_MS = 150;

/** Loads the decoder. It is a separate file, so visitors who never scan a code never download it. */
export async function loadQrDecoder(): Promise<QrDecoder> {
  const { decodeQR } = await import('qr/decode.js').catch(() => {
    throw new QrError('load');
  });
  return (picture) => {
    try {
      return decodeQR(picture);
    } catch {
      // It throws when there is no code, which is the usual case for a camera frame.
      return null;
    }
  };
}

function pixels(source: CanvasImageSource, width: number, height: number, longestSide: number) {
  const scale = Math.min(1, longestSide / Math.max(width, height), Math.sqrt(MAX_PIXELS / (width * height)));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (context === null) {
    throw new QrError('badImage');
  }
  // A code saved as a transparent picture would otherwise be black on black.
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return context.getImageData(0, 0, canvas.width, canvas.height);
}

export async function readQrFromImage(file: Blob): Promise<string> {
  const [decode, image] = await Promise.all([
    loadQrDecoder(),
    createImageBitmap(file).catch(() => {
      throw new QrError('badImage');
    }),
  ]);
  try {
    const longest = Math.max(image.width, image.height);
    for (const [index, side] of IMAGE_SIDES.entries()) {
      if (index > 0 && longest <= (IMAGE_SIDES[index - 1] ?? 0)) {
        break;
      }
      const text = decode(pixels(image, image.width, image.height, side));
      if (text !== null) {
        return text;
      }
    }
  } finally {
    image.close();
  }
  throw new QrError('noCode');
}

export function hasCamera(): boolean {
  return typeof navigator.mediaDevices?.getUserMedia === 'function';
}

function cameraFailure(error: unknown): QrFailure {
  const name = error instanceof DOMException ? error.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return 'denied';
  }
  return name === 'NotFoundError' || name === 'OverconstrainedError' ? 'noCamera' : 'camera';
}

async function openCamera(signal: AbortSignal): Promise<MediaStream> {
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
    });
  } catch (error: unknown) {
    throw new QrError(cameraFailure(error));
  }
  const stop = () => stream.getTracks().forEach((track) => track.stop());
  if (signal.aborted) {
    // The visitor cancelled while the browser was still asking for permission.
    stop();
  } else {
    signal.addEventListener('abort', stop, { once: true });
  }
  return stream;
}

/**
 * Shows the camera in `video` until a code is read. Aborting `signal` turns the camera off, and
 * the caller must do that in every case; the answer is then `null`.
 */
export async function readQrFromCamera(video: HTMLVideoElement, signal: AbortSignal): Promise<string | null> {
  const [decode, stream] = await Promise.all([loadQrDecoder(), openCamera(signal)]);
  if (signal.aborted) {
    return null;
  }
  let isCut = false;
  // Fires when the camera is unplugged or its permission is taken back, not when we stop it.
  stream.getTracks().forEach((track) => track.addEventListener('ended', () => (isCut = true)));
  video.srcObject = stream;
  // Autoplay may be refused in a power-saving mode; frames are read as soon as there are any.
  void video.play().catch(() => undefined);

  while (!signal.aborted) {
    if (isCut) {
      throw new QrError('camera');
    }
    if (video.videoWidth > 0) {
      const text = decode(pixels(video, video.videoWidth, video.videoHeight, FRAME_SIDE));
      if (text !== null) {
        return text;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, FRAME_PAUSE_MS));
  }
  return null;
}
