import { SCAM_TYPES } from '@/features/scams/scamTypes';
import type { Locale } from '@/lib/i18n/locale';

/** Lower case, no accents, one space between words: "Người giao HÀNG!" becomes "nguoi giao hang". */
function plainWords(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z\d]+/g, ' ')
    .trim();
}

/** Words that almost every search and every story has. */
const COMMON_WORDS = new Set(['lua', 'dao', 'kieu', 'bi', 'tin', 'nhan', 'the', 'a', 'scam', 'scams']);

/** What people call a scam when its title and story use other words, in plain words of both languages. */
const OTHER_NAMES: Readonly<Record<string, string>> = {
  police: 'cong an vien kiem sat toa an vneid phat nguoi dinh danh lenh bat police court',
  bank: 'ngan hang khoa the mat tien tai khoan phi thuong nien sms brandname bank',
  delivery: 'ship shipper shiper giao hang buu dien buu pham don hang hoi vien parcel courier',
  job: 'viec lam online tuyen dung ctv cong tac vien viec nhe luong cao lam nhiem vu campuchia cambodia job task',
  relative: 'nguoi than ban be con cap cuu muon tien deepfake gia giong hack facebook zalo relative',
  boss: 'gia sep giam doc lanh dao ke toan doi so tai khoan email doi tac hoc phi the cao boss ceo gift card invoice',
  prize: 'trung thuong qua tang iphone xe may vong quay tri an prize gift lucky',
  invest: 'dau tu chung khoan tien ao coin crypto forex san vang investment trading',
  abroad:
    'xuat khau lao dong di lam nuoc ngoai uc han quoc nhat ban visa du hoc ho so xkld overseas job abroad',
  fortune: 'xem boi boi toan cung giai han thay cung yem bua duyen am tam linh fortune teller ritual curse',
  loan: 'vay tien vay nong app vay tin dung den loan',
  cash: 'doi tien moi tien le tien li xi tien gia tet seri dep banknote lucky money',
  debt: 'doi no no xau khung bo dien thoai boi nho beu xau tin dung den app vay chuyen nham tien nguoi tham chieu debt collector',
  utility: 'tien dien tien nuoc cat dien evn hoa don electricity water bill',
  hospital: 'benh vien cap cuu con tai nan nha truong hospital accident',
  ticket: 've may bay ve xe khach san tour du lich phong homestay ticket hotel travel',
  medicine:
    'thuoc nam thuoc bac thuc pham chuc nang bac si gia luong y chua benh tieu duong xuong khop giam can medicine doctor cure supplement',
  fireworks: 'phao hoa phao no phao tet z121 bo quoc phong bo cong an firecrackers',
  rent: 'thue phong tro nha tro thue nha dat coc giu cho sinh vien landlord rental apartment',
  land: 'mua ban dat nen nha dat dat ngop dat coc giu cho so do so hong moi gioi bat dong san land property plot',
  lost: 'tim cho meo that lac mat vi roi giay to nhat duoc tien chuoc lost pet wallet ransom',
  romance: 'tinh cam tinh yeu hen ho yeu qua mang ban trai ban gai tan tinh dating love',
  buyer: 'ban hang nguoi mua cho dat coc link nhan tien buyer seller',
  receipt:
    'bill gia bien lai uy nhiem chi chuyen khoan nham chuyen du ma qr dan de shop ban hang receipt seller',
  shop: 'mua hang online web ban hang fanpage livestream gia re sale xa kho dat coc khong giao hang shop shopping store',
  order:
    'dat com dat tiec dat hang bo doi quan doi doanh trai nha hang quan an luong kho ruou mua ho restaurant army bulk order',
  refund:
    'hoan tien don hang loi cskh cham soc khach hang nhan vien san shopee lazada tiktok shop refund support',
  vote: 'binh chon cuoc thi vote mat facebook clip video co phai ban khong is this you',
  page: 'khoa facebook fanpage ban quyen vi pham khang nghi tich xanh meta apple icloud google gmail netflix email hacked account support',
  malware:
    'thiep moi thiep cuoi thiep giang sinh tat nien tep la file apk ma doc virus cai ung dung app la malware invitation card',
  qrlogin:
    'quet ma qr zalo telegram whatsapp mat tai khoan zalo chiem zalo dang nhap may tinh scan qr code login',
  sextortion: 'tong tien anh nong clip nong khoa than goi video ghep mat blackmail nude',
  account: 'cho thue ban tai khoan ngan hang rua tien rent account mule',
  sim: 'khoa sim thue bao chinh chu nha mang viettel vinaphone mobifone sinh trac hoc sim card carrier',
  benefit:
    'thuong tet ho tro tet cong doan nhan su luong tro cap an sinh sinh con thai san bonus union allowance',
  charity: 'tu thien quyen gop ung ho bao lu mo tim donation charity',
  recovery: 'lay lai tien thu hoi tien bi lua luat su recover refund',
};

/**
 * The scams that mention every word typed, or the start of it, in their names, story, signs or
 * sample. When none does, those that mention the most, if that is at least half of the words. The
 * ones with the most of those words in their names come first.
 */
export function findScams(query: string, locale: Locale): typeof SCAM_TYPES {
  const wanted = plainWords(query).split(' ');
  const telling = wanted.filter((word) => !COMMON_WORDS.has(word));
  const scored = SCAM_TYPES.map((scam) => {
    const { title, story, signs, advice } = scam.copy[locale];
    const names = ` ${plainWords(title)} ${OTHER_NAMES[scam.id] ?? ''}`;
    const text = `${names} ${plainWords([story, ...signs, advice, scam.sample].join(' '))}`;
    const count = (words: readonly string[], within: string) =>
      words.filter((word) => within.includes(` ${word}`)).length;
    return {
      scam,
      isFull: count(wanted, text) === wanted.length,
      share: count(telling, text) / (telling.length || 1),
      // A whole word tells more than the start of one: "khoa" is also the start of "khoan".
      named: count(telling, names) + telling.filter((word) => ` ${names} `.includes(` ${word} `)).length,
    };
  });
  const full = scored.filter(({ isFull }) => isFull);
  const best = Math.max(...scored.map(({ share }) => share));
  const found = full.length > 0 ? full : scored.filter(({ share }) => share === best && share >= 0.5);
  // Not toSorted, which phones from before 2023 lack.
  return [...found].sort((a, b) => b.named - a.named).map(({ scam }) => scam);
}
