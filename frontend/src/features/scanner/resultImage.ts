import type { Finding, RiskLevel } from '@/features/scanner/schemas/scanResponse';

/**
 * Draws a result as a picture to send to family, for example in Zalo.
 *
 * Like the copied summary it holds only the risk level, the score, the registered domain, finding
 * titles, the matching advice and the caveat. The link itself, its path and its query are never
 * given to this module. The domain is written so that no app turns it into a link.
 */
export interface ResultImageText {
  readonly riskLevel: Exclude<RiskLevel, 'LOW'>;
  readonly score: number;
  readonly date: string;
  readonly domainLabel: string;
  readonly domain: string;
  readonly levelLabel: string;
  readonly reasonsLabel: string;
  readonly reasons: readonly string[];
  readonly moreReasons: string | null;
  readonly action: string;
  readonly note: string;
  readonly site: string | null;
}

const MAX_REASONS = 3;

const WIDTH = 1080;
const PAD = 72;
const INNER = WIDTH - 2 * PAD;

/** Always the light theme, so the picture reads the same in every chat app. */
const INK = '#14243b';
const SOFT = '#40536a';
const MUTED = '#5b6b80';
const LINE = '#dce5ee';
const TONES: Record<ResultImageText['riskLevel'], { strong: string; soft: string }> = {
  MODERATE: { strong: '#b45309', soft: '#fdf3e4' },
  HIGH: { strong: '#c2410c', soft: '#fdeee6' },
  CRITICAL: { strong: '#be123c', soft: '#fdebef' },
};

const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";
const MONO = "ui-monospace, 'Cascadia Code', 'Source Code Pro', Menlo, Consolas, monospace";

/** `vcb-rewards.com` as `vcb-rewards[.]com`, which chat apps leave as plain text. */
export function unlinkedDomain(domain: string): string {
  return domain.replaceAll('.', '[.]');
}

/** The findings that added most to the score, in the server's order when they are equal. */
export function mainReasons(findings: readonly Finding[]): { titles: string[]; more: number } {
  const titles = findings
    .filter((finding) => finding.points > 0)
    .sort((a, b) => b.points - a.points)
    .map((finding) => finding.title);
  return { titles: titles.slice(0, MAX_REASONS), more: Math.max(0, titles.length - MAX_REASONS) };
}

type Context = CanvasRenderingContext2D;

function wrap(context: Context, text: string, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const longer = line === '' ? word : line + ' ' + word;
    if (line !== '' && context.measureText(longer).width > width) {
      lines.push(line);
      line = word;
    } else {
      line = longer;
    }
  }
  return [...lines, line];
}

/** Breaks a name without spaces anywhere; a shortened domain could pass for another one. */
function wrapAnywhere(context: Context, text: string, width: number): string[] {
  const lines = [''];
  for (const character of text) {
    if (context.measureText(lines.at(-1) + character).width > width) {
      lines.push('');
    }
    lines[lines.length - 1] += character;
  }
  return lines;
}

function box(context: Context, x: number, y: number, width: number, height: number, color: string) {
  context.fillStyle = color;
  context.beginPath();
  context.roundRect(x, y, width, height, Math.min(28, height / 2));
  context.fill();
}

/** Draws everything and returns the height it takes, so a first run can measure. */
function draw(context: Context, text: ResultImageText, logo: ImageBitmap | null): number {
  const tone = TONES[text.riskLevel];
  let y = 0;

  function write(lines: string[], font: string, color: string, lineHeight: number, x = PAD) {
    context.font = font;
    context.fillStyle = color;
    for (const line of lines) {
      context.fillText(line, x, y + lineHeight * 0.76);
      y += lineHeight;
    }
  }
  function paragraph(value: string, font: string, color: string, lineHeight: number, indent = 0) {
    context.font = font;
    write(wrap(context, value, INNER - indent), font, color, lineHeight, PAD + indent);
  }

  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, context.canvas.width, context.canvas.height);
  context.fillStyle = tone.strong;
  context.fillRect(0, 0, WIDTH, 14);

  y = 60;
  if (logo !== null) {
    context.drawImage(logo, PAD, y, 60, 60);
  }
  context.textAlign = 'right';
  context.font = `28px ${SANS}`;
  context.fillStyle = MUTED;
  context.fillText(text.date, WIDTH - PAD, y + 41);
  context.textAlign = 'left';
  write(['LinkSentry'], `700 40px ${SANS}`, INK, 60, logo === null ? PAD : PAD + 78);

  y += 48;
  paragraph(text.domainLabel, `30px ${SANS}`, MUTED, 44);
  let size = 64;
  do {
    context.font = `700 ${size}px ${MONO}`;
  } while (context.measureText(text.domain).width > INNER && (size -= 4) >= 36);
  write(wrapAnywhere(context, text.domain, INNER), context.font, INK, Math.max(size, 36) * 1.35);

  y += 28;
  const panel = y;
  box(context, PAD, panel, INNER, 250, tone.soft);
  context.font = `800 130px ${SANS}`;
  context.fillStyle = INK;
  context.fillText(String(text.score), PAD + 40, panel + 145);
  const scoreWidth = context.measureText(String(text.score)).width;
  context.font = `600 44px ${SANS}`;
  context.fillStyle = MUTED;
  context.fillText('/100', PAD + 52 + scoreWidth, panel + 145);
  context.font = `700 40px ${SANS}`;
  const levelWidth = context.measureText(text.levelLabel).width + 64;
  box(context, WIDTH - PAD - 40 - levelWidth, panel + 68, levelWidth, 80, tone.strong);
  context.fillStyle = '#ffffff';
  context.fillText(text.levelLabel, WIDTH - PAD - 8 - levelWidth, panel + 122);
  box(context, PAD + 40, panel + 190, INNER - 80, 20, '#ffffff');
  box(context, PAD + 40, panel + 190, Math.max(20, ((INNER - 80) * text.score) / 100), 20, tone.strong);
  y = panel + 250 + 44;

  if (text.reasons.length > 0) {
    paragraph(text.reasonsLabel, `700 36px ${SANS}`, INK, 58);
    for (const reason of text.reasons) {
      box(context, PAD + 4, y + 19, 14, 14, tone.strong);
      paragraph(reason, `34px ${SANS}`, SOFT, 50, 40);
      y += 8;
    }
    if (text.moreReasons !== null) {
      paragraph(text.moreReasons, `30px ${SANS}`, MUTED, 48, 40);
    }
    y += 26;
  }

  paragraph(text.action, `600 34px ${SANS}`, INK, 50);

  y += 34;
  context.fillStyle = LINE;
  context.fillRect(PAD, y, INNER, 2);
  y += 26;
  paragraph(text.note, `27px ${SANS}`, MUTED, 40);
  if (text.site !== null) {
    paragraph(text.site, `600 27px ${SANS}`, MUTED, 40);
  }
  return Math.ceil(y + 46);
}

async function loadLogo(): Promise<ImageBitmap | null> {
  try {
    const response = await fetch('/brand/linksentry-mark.png');
    return response.ok ? await createImageBitmap(await response.blob()) : null;
  } catch {
    // The picture is just as useful without it.
    return null;
  }
}

export async function drawResultImage(text: ResultImageText): Promise<Blob> {
  const logo = await loadLogo();
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (context === null) {
    throw new Error('Canvas is not available.');
  }
  const height = draw(context, text, null);
  // Setting the size clears the canvas and its state.
  canvas.width = WIDTH;
  canvas.height = height;
  draw(context, text, logo);
  logo?.close();
  const picture = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (picture === null) {
    throw new Error('The picture could not be created.');
  }
  return picture;
}

/** Phones and tablets have a share sheet people know; a computer saves the file. */
export function opensShareSheet(): boolean {
  return (
    typeof navigator.canShare === 'function' &&
    window.matchMedia?.('(pointer: coarse)').matches === true &&
    navigator.canShare({ files: [new File([], 'result.png', { type: 'image/png' })] })
  );
}

function download(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  // The browser may read the file a little later.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Opens the share sheet where there is one, otherwise saves the picture. */
export async function sendResultImage(picture: Blob): Promise<'shared' | 'cancelled' | 'saved'> {
  const file = new File([picture], 'linksentry.png', { type: 'image/png' });
  if (opensShareSheet()) {
    try {
      await navigator.share({ files: [file] });
      return 'shared';
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return 'cancelled';
      }
      // Some in-app browsers offer sharing and then refuse it.
    }
  }
  download(file);
  return 'saved';
}
