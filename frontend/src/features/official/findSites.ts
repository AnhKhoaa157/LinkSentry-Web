import { OFFICIAL_SITES, type OfficialSite } from '@/features/official/officialSites';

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
