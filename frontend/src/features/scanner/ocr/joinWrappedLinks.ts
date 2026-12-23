/** A chat bubble breaks a long link over several lines, mostly after one of these. */
const BREAKS_AFTER = /[-_/=?&%#]$/;
const LINK_START = /^(?:https?:\/\/|www\.)|^[a-z\d-]+(?:\.[a-z\d-]+)+(?:[/?]|-?$)/i;
/** What may go on a link: no accents, and not a link of its own. */
const LINK_PART = /^(?!https?:|www\.)[\w./?=&%#~+-]+$/i;

/**
 * Text read from a picture as one line, with each link that was broken over lines in one piece. A
 * break with no hyphen or slash is only taken for one when the line was full and the rest goes on
 * like a link, because the next line may just as well begin the next sentence.
 */
export function joinWrappedLinks(text: string): string {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
  const longest = Math.max(0, ...lines.map((line) => line.length));
  let joined = '';
  let previous = '';
  for (const line of lines) {
    const end = joined.split(' ').pop() ?? '';
    const start = line.split(' ')[0] ?? '';
    const isFull = previous.length >= longest * 0.7;
    const goesOn =
      LINK_START.test(end) &&
      LINK_PART.test(start) &&
      (BREAKS_AFTER.test(end) || (isFull && /\w[./?=&]\w/.test(start)));
    joined += (joined === '' || goesOn ? '' : ' ') + line;
    previous = line;
  }
  return joined;
}
