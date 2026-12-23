/** Side of the squares the picture is measured in, and how many around each one count with it. */
const CELL = 16;
const REACH = 2;
/** Keeps the noise of an empty area from being blown up into marks. */
const CALM = 6;
const PAPER = 200;
const CONTRAST = 70;

/**
 * Turns the picture into dark letters on light paper, wherever they are light on a colour, as in the
 * purple bubbles of Messenger. Letters cover less of an area than what is behind them, so the side
 * of the average that few pixels lie far out on is the letters' side.
 */
export function flattenBackground(pixels: Uint8ClampedArray, width: number, height: number): void {
  const columns = Math.ceil(width / CELL);
  const rows = Math.ceil(height / CELL);
  const cells = columns * rows;
  // Per square: how many pixels, and the sums of their brightness, its square and its cube.
  const sums = [0, 1, 2, 3].map(() => new Float64Array(cells)) as [
    Float64Array,
    Float64Array,
    Float64Array,
    Float64Array,
  ];
  const brightness = (at: number) =>
    0.299 * (pixels[at] ?? 0) + 0.587 * (pixels[at + 1] ?? 0) + 0.114 * (pixels[at + 2] ?? 0);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cell = Math.floor(y / CELL) * columns + Math.floor(x / CELL);
      const value = brightness((y * width + x) * 4);
      let power = 1;
      for (const sum of sums) {
        sum[cell] = (sum[cell] ?? 0) + power;
        power *= value;
      }
    }
  }

  const average = new Float32Array(cells);
  /** Contrast per step of brightness: negative where the letters are the light ones. */
  const slope = new Float32Array(cells);
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const [count, first, second, third] = sums.map((sum) => {
        let total = 0;
        for (let r = Math.max(0, row - REACH); r <= Math.min(rows - 1, row + REACH); r++) {
          for (let c = Math.max(0, column - REACH); c <= Math.min(columns - 1, column + REACH); c++)
            total += sum[r * columns + c] ?? 0;
        }
        return total;
      }) as [number, number, number, number];
      const mean = first / count;
      const spread = Math.sqrt(Math.max(0, second / count - mean ** 2));
      const lean = third / count - (3 * mean * second) / count + 2 * mean ** 3;
      average[row * columns + column] = mean;
      slope[row * columns + column] = ((lean > 0 ? -1 : 1) * CONTRAST) / (spread + CALM);
    }
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cell = Math.floor(y / CELL) * columns + Math.floor(x / CELL);
      const at = (y * width + x) * 4;
      const value = PAPER + (brightness(at) - (average[cell] ?? 0)) * (slope[cell] ?? 0);
      pixels[at] = pixels[at + 1] = pixels[at + 2] = value;
    }
  }
}
