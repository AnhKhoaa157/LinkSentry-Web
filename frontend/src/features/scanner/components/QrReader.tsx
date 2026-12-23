import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useRef,
  useState,
  type ChangeEvent,
  type Ref,
} from 'react';

import {
  hasCamera,
  QrError,
  readQrFromCamera,
  readQrFromImage,
  type QrFailure,
} from '@/features/scanner/qr/readQr';
import { useLocale } from '@/lib/i18n/useLocale';

const FAILURE_KEYS = {
  load: 'scanner.qr.error.load',
  denied: 'scanner.qr.error.denied',
  noCamera: 'scanner.qr.error.noCamera',
  camera: 'scanner.qr.error.camera',
  badImage: 'scanner.qr.error.badImage',
  noCode: 'scanner.qr.error.noCode',
} as const satisfies Record<QrFailure, string>;

/** Whether the text was inside a QR code, or is what a picture without one shows. */
export type ReadFrom = 'code' | 'words';

export interface QrReaderHandle {
  /** Reads a picture that came from elsewhere, such as one shared from another app. */
  readonly readPicture: (image: Blob) => void;
}

interface Props {
  readonly ref: Ref<QrReaderHandle>;
  readonly onStart: () => void;
  readonly onRead: (text: string, from: ReadFrom) => void;
}

/**
 * Reads a QR code with the camera, or a chosen or pasted picture: its QR code if it has one, or else
 * the words in it. Everything is read on the device.
 */
export function QrReader({ ref, onStart, onRead }: Props) {
  const { t } = useLocale();
  const [source, setSource] = useState<'camera' | 'image' | 'words' | null>(null);
  const [failure, setFailure] = useState<QrFailure | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const readRef = useRef<AbortController | null>(null);

  // Never leave the camera on where nobody can see that it is.
  useEffect(() => {
    function stopWhenHidden() {
      if (document.hidden) {
        readRef.current?.abort();
      }
    }
    document.addEventListener('visibilitychange', stopWhenHidden);
    return () => {
      document.removeEventListener('visibilitychange', stopWhenHidden);
      readRef.current?.abort();
    };
  }, []);

  function read(
    from: 'camera' | 'image',
    run: (signal: AbortSignal) => Promise<readonly [text: string, from: ReadFrom] | null>,
  ) {
    readRef.current?.abort();
    const current = new AbortController();
    readRef.current = current;
    current.signal.addEventListener('abort', () => setSource(null), { once: true });
    onStart();
    setFailure(null);
    setSource(from);
    void run(current.signal)
      .then(
        (found) => {
          if (found !== null && !current.signal.aborted) {
            onRead(...found);
          }
        },
        (error: unknown) => {
          if (!current.signal.aborted) {
            setFailure(error instanceof QrError ? error.failure : from === 'camera' ? 'camera' : 'badImage');
          }
        },
      )
      .finally(() => {
        // Also turns the camera off. A newer read has already done so.
        if (readRef.current === current) {
          current.abort();
        }
      });
  }

  function toggleCamera() {
    if (source === 'camera') {
      readRef.current?.abort();
      return;
    }
    read('camera', async (signal) => {
      const text = videoRef.current === null ? null : await readQrFromCamera(videoRef.current, signal);
      return text === null ? null : [text, 'code'];
    });
  }

  async function readImage(file: Blob, signal: AbortSignal): Promise<readonly [string, ReadFrom] | null> {
    try {
      return [await readQrFromImage(file), 'code'];
    } catch (error: unknown) {
      if (!(error instanceof QrError) || error.failure !== 'noCode') {
        throw error;
      }
    }
    if (signal.aborted) {
      return null;
    }
    setSource('words');
    const text = await import('@/features/scanner/ocr/readText')
      .then(({ readText }) => readText(file))
      .catch(() => {
        throw new QrError('load');
      });
    if (text === '') {
      throw new QrError('noCode');
    }
    return [text, 'words'];
  }

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Lets the same picture be chosen again.
    event.target.value = '';
    if (file !== undefined) {
      read('image', (signal) => readImage(file, signal));
    }
  }

  const handlePaste = useEffectEvent((event: ClipboardEvent) => {
    const data = event.clipboardData;
    const image = [...(data?.files ?? [])].find((file) => file.type.startsWith('image/'));
    // Text copied from a document can bring a picture of itself along; the text is what was meant.
    const hasText = (data?.getData('text/plain') ?? '') !== '';
    if (image === undefined || hasText || rootRef.current?.closest('[hidden]') !== null) {
      return;
    }
    event.preventDefault();
    read('image', (signal) => readImage(image, signal));
  });

  useImperativeHandle(ref, () => ({
    readPicture: (image) => read('image', (signal) => readImage(image, signal)),
  }));

  // A screenshot can be pasted anywhere on the page.
  useEffect(() => {
    const listener = (event: ClipboardEvent) => handlePaste(event);
    document.addEventListener('paste', listener);
    return () => document.removeEventListener('paste', listener);
  }, []);

  return (
    <div ref={rootRef} className="mt-4">
      <div role="group" aria-label={t('scanner.qr.label')} className="flex flex-wrap items-center gap-2">
        <p className="text-content-primary mr-1 text-sm font-bold max-sm:w-full">{t('scanner.qr.label')}</p>
        {hasCamera() ? (
          <button type="button" onClick={toggleCamera} className="ui-button ui-button-secondary">
            {t(source === 'camera' ? 'scanner.qr.stopCamera' : 'scanner.qr.camera')}
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="ui-button ui-button-secondary"
        >
          {t('scanner.qr.image')}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          aria-label={t('scanner.qr.image')}
          onChange={handleFile}
          hidden
        />
        {/* Phones have no key for it, and their image button opens the screenshots anyway. */}
        <span className="body-muted hidden text-sm pointer-fine:inline">{t('scanner.qr.paste')}</span>
      </div>

      <div hidden={source !== 'camera'} className="mt-3">
        <video
          ref={videoRef}
          muted
          playsInline
          aria-label={t('scanner.qr.videoLabel')}
          className="bg-surface-inset max-h-[60vh] min-h-40 w-full max-w-md rounded-xl object-cover"
        />
      </div>

      <p role="status" className="body-secondary text-sm leading-6 not-empty:mt-2">
        {source === 'camera'
          ? t('scanner.qr.aim')
          : source === 'image'
            ? t('scanner.qr.reading')
            : source === 'words'
              ? t('scanner.image.reading')
              : null}
      </p>
      {failure !== null ? (
        <p role="alert" className="text-danger mt-2 text-sm leading-6">
          {t(FAILURE_KEYS[failure])}
        </p>
      ) : null}
    </div>
  );
}
