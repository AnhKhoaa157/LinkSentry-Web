/**
 * Turns a Punycode host back into the letters a reader sees: `xn--binnce-5nf.com` becomes
 * `binаnce.com`, with a Cyrillic "а". Nothing is looked up online.
 */
export function readableHost(asciiHost: string): string {
  return asciiHost
    .split('.')
    .map((label) => (label.startsWith('xn--') ? (decode(label.slice(4)) ?? label) : label))
    .join('.');
}

const DIGITS = 'abcdefghijklmnopqrstuvwxyz0123456789';
const BASE = DIGITS.length;
const FIRST_LETTER = 0x80;
const LAST_CODE_POINT = 0x10ffff;

/** The decoding procedure of RFC 3492, section 6.2, or null when the text is not valid Punycode. */
function decode(text: string): string | null {
  const plainEnd = text.lastIndexOf('-');
  const output = [...text.slice(0, Math.max(plainEnd, 0))];
  let codePoint = FIRST_LETTER;
  let bias = 72;
  let index = 0;
  let position = plainEnd > 0 ? plainEnd + 1 : 0;

  while (position < text.length) {
    const before = index;
    let weight = 1;
    for (let k = BASE; ; k += BASE) {
      const digit = DIGITS.indexOf(text.charAt(position));
      if (position >= text.length || digit < 0) {
        return null;
      }
      position += 1;
      index += digit * weight;
      const threshold = Math.min(Math.max(k - bias, 1), 26);
      if (digit < threshold) {
        break;
      }
      weight *= BASE - threshold;
    }
    const length = output.length + 1;
    bias = adapt(index - before, length, before === 0);
    codePoint += Math.floor(index / length);
    index %= length;
    if (codePoint > LAST_CODE_POINT) {
      return null;
    }
    output.splice(index, 0, String.fromCodePoint(codePoint));
    index += 1;
  }
  return output.join('');
}

function adapt(delta: number, length: number, isFirst: boolean): number {
  let rest = Math.floor(delta / (isFirst ? 700 : 2));
  rest += Math.floor(rest / length);
  let k = 0;
  for (; rest > 455; k += BASE) {
    rest = Math.floor(rest / (BASE - 1));
  }
  return k + Math.floor((BASE * rest) / (rest + 38));
}
