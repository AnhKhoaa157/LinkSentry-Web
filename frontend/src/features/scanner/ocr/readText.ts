/**
 * Reads the words in a screenshot, in the browser: the picture never leaves the device. The reader
 * is several megabytes, so it is only loaded for a picture without a QR code.
 */
import languageUrl from '@tesseract.js-data/vie/4.0.0_best_int/vie.traineddata.gz?url';
import { createWorker, OEM } from 'tesseract.js';
import coreUrl from 'tesseract.js-core/tesseract-core-simd-lstm.wasm.js?url';
import workerUrl from 'tesseract.js/dist/worker.min.js?url';

import { flattenBackground } from '@/features/scanner/ocr/flattenBackground';
import { joinWrappedLinks } from '@/features/scanner/ocr/joinWrappedLinks';

/** Below this the reader is guessing, as it does with a photo that holds no text. */
const MIN_CONFIDENCE = 50;

/**
 * The reader skips white letters on a coloured bubble and is sure of what little it did read, so a
 * result this short is read again with the background flattened. Only then: in other screenshots
 * that way of reading made more mistakes.
 */
const SHORT_TEXT = 80;

/** Longest side of the picture when it is read. iOS gives back an empty canvas for much larger ones. */
const LONGEST_SIDE = 4000;
/**
 * The reader mistakes letters in a small picture, "vieteombank" for "vietcombank". At this width it
 * read every link in screenshots of five sizes; at their own size, three out of four.
 */
const GOOD_WIDTH = 1600;
const MAX_ENLARGEMENT = 5;

export async function readText(file: Blob): Promise<string> {
  const picture = await draw(file);
  const worker = await createWorker('vie', OEM.LSTM_ONLY, {
    // It adds "/vie.traineddata.gz" to this address. The file has another name here, so that goes
    // into a query, which the server ignores.
    langPath: `${new URL(languageUrl, window.location.href).href}?file=`,
    workerPath: new URL(workerUrl, window.location.href).href,
    corePath: new URL(coreUrl, window.location.href).href,
    workerBlobURL: false,
    cacheMethod: 'none',
  });
  try {
    const first = (await worker.recognize(picture)).data;
    const text = first.confidence < MIN_CONFIDENCE ? '' : joinWrappedLinks(first.text);
    // A photo without words gives a long text of guesses, and is not worth a second try.
    if (first.text.length >= SHORT_TEXT) return text;

    flatten(picture);
    const second = (await worker.recognize(picture)).data;
    return second.confidence >= MIN_CONFIDENCE && second.text.length > first.text.length
      ? joinWrappedLinks(second.text)
      : text;
  } finally {
    // It holds a lot of memory for a phone.
    await worker.terminate();
  }
}

function flatten(picture: HTMLCanvasElement): void {
  const context = picture.getContext('2d');
  if (context === null) return;
  const image = context.getImageData(0, 0, picture.width, picture.height);
  flattenBackground(image.data, picture.width, picture.height);
  context.putImageData(image, 0, 0);
}

async function draw(file: Blob): Promise<HTMLCanvasElement> {
  const image = await createImageBitmap(file);
  const scale = Math.min(
    Math.max(1, Math.min(GOOD_WIDTH / image.width, MAX_ENLARGEMENT)),
    LONGEST_SIDE / Math.max(image.width, image.height),
  );
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d');
  if (context !== null) {
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
  }
  image.close();
  return canvas;
}
