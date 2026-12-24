import { HOTLINES } from '@/features/official/hotlines';
import { OFFICIAL_SITES, type OfficialSite } from '@/features/official/officialSites';
import { findWrittenLinks } from '@/features/scanner/findLinks';

/** Without accents, capitals and what stands between words, so that "Bảo hiểm" finds "bao-hiem". */
function plain(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z\d]/g, '');
}

const INDEX = OFFICIAL_SITES.map((site) => ({
  site,
  names: [site.name, site.id, ...site.words.split(' ')].map(plain).filter(Boolean),
}));

/** The sites with a name that holds what was typed. */
export function searchSites(query: string): readonly OfficialSite[] {
  const wanted = plain(query);
  if (wanted === '') {
    return [];
  }
  return INDEX.filter(({ names }) => names.some((name) => name.includes(wanted))).map(({ site }) => site);
}

/** Words around a name in a question for its site, as in "trang web của ngân hàng Vietcombank" or "hotline Vietcombank". */
const FILLER =
  /(?<!\p{L})(?:trang web|website|tổng đài|hotline|số điện thoại|web|trang|app|ứng dụng|chính thức|official|site|of|the|của|ngân hàng|bank|là gì|\?)(?!\p{L})/giu;

/** The sites whose name is all that was typed, apart from words such as "trang web" and "ngân hàng". */
export function namedSites(text: string): readonly OfficialSite[] {
  const typed = text.normalize('NFC');
  const wanted = [plain(typed), plain(typed.replace(FILLER, ''))].filter((name) => name.length > 1);
  return INDEX.filter(({ names }) => names.some((name) => wanted.includes(name))).map(({ site }) => site);
}

/** Names that are ordinary words too, as in "giao hàng nhanh nha shop". */
const ALSO_WORDS = new Set(['giaohangnhanh', 'giaohangtietkiem']);
/** Messages name an app such as Zalo as the place to write to, not as the sender. */
const MENTIONED = INDEX.filter(
  ({ site }) =>
    ['bank', 'pay', 'shop'].includes(site.group) || HOTLINES.some((hotline) => hotline.id === site.id),
).map(({ site, names }) => ({ site, names: names.filter((name) => !ALSO_WORDS.has(name)) }));
const MAX_NAME_WORDS = 5;
const MAX_MENTIONED = 3;
/** Next to the name of a bank, these make it the place that some account is at. */
const ACCOUNT = /^(?:\d{6,}|stk|tk)$/;
/** "Chuyển qua MoMo" and "mua 5 thẻ Viettel" name what to pay with. */
const PAID_WITH = /(?:^| )(?:qua|cao|\d+ the)$/;
/** With other accents the same letters are other words, as in "diễn lúc 8h". */
const ACCENTED: Readonly<Record<string, string>> = {
  dienluc: 'điện lực',
  tiendien: 'tiền điện',
  buudien: 'bưu điện',
  vetau: 'vé tàu',
};
/** Two or more ordinary words side by side spell these: "vé xe rẻ" is no "Vexere". */
const ONE_WORD = new Set(['vexere']);

/** The organisations that a message names, for someone who wants to ask them. Links are left out. */
export function mentionedSites(message: string): readonly OfficialSite[] {
  let text = message.normalize('NFC');
  for (const link of findWrittenLinks(text)) {
    text = text.replaceAll(link, ' ').replaceAll(link.replace(/^https:\/\//, ''), ' ');
  }
  const written = text.toLowerCase().match(/[\p{L}\d]+/gu) ?? [];
  const words = written.map(plain);
  const found = new Set<OfficialSite>();
  for (const at of words.keys()) {
    const before = words.slice(Math.max(0, at - 3), at);
    for (let length = 1; length <= MAX_NAME_WORDS; length += 1) {
      const name = words.slice(at, at + length).join('');
      const spelled = written.slice(at, at + length).join(' ');
      const isOtherWords =
        (ACCENTED[name] !== undefined && spelled !== ACCENTED[name] && /[^a-z\d ]/.test(spelled)) ||
        (ONE_WORD.has(name) && spelled !== name);
      const around = [...before, ...words.slice(at + length, at + length + 3)];
      if (!isOtherWords && !PAID_WITH.test(before.join(' ')) && !around.some((word) => ACCOUNT.test(word))) {
        MENTIONED.filter(({ names }) => names.includes(name)).forEach(({ site }) => found.add(site));
      }
    }
  }
  return [...found].slice(0, MAX_MENTIONED);
}
