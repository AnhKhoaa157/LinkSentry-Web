/**
 * Points out what scam messages often do besides holding a link, such as asking for an OTP.
 *
 * It runs in the browser on the pasted message, which never leaves the device. It gives no score
 * and no verdict: genuine messages do some of these things too, and a scam may do none of them.
 */

import { findWrittenLinks, readableText } from '@/features/scanner/findLinks';
import { hasNameBeforeHost } from '@/features/scanner/nameBeforeHost';
import { unwrapLink } from '@/features/scanner/unwrapLink';

/** In the order they are shown: what costs a reader the most comes first. */
export const MESSAGE_SIGNS = [
  'nameBeforeHost',
  'secret',
  'forward',
  'scan',
  'papers',
  'blackmail',
  'login',
  'bait',
  'app',
  'pay',
  'receipt',
  'hide',
  'relative',
  'official',
  'threat',
  'easyMoney',
  'prize',
  'moveChat',
  'stranger',
  'hurry',
] as const;

export type MessageSign = (typeof MESSAGE_SIGNS)[number];

const SECRET =
  '(?:otp|ma (?:xac (?:thuc|nhan|minh)|bao mat|pin|cvv)|mat khau|cvv|cvc|so the|thong tin (?:the(?! thao)|dang nhap|tai khoan)|(?:12|24|cum) tu (?:[a-z]+ )?(?:khoi phuc|bi mat)|(?:seed|recovery) phrase|(?:2|hai) mat the|password|passcode|(?<!(?:het|sac|can|cuc|thay|yeu) )pin|' +
  '(?:verification|security|login) code|card number)';

/**
 * What a phone dials to send its calls to another number, as in *21*0912345678#. The text "DS
 * 8984… gửi 901" moves the number itself to another SIM.
 */
const FORWARD_CODE = '(?:21|61|62|67|002|004)';
const DIALS_FORWARD = new RegExp(`\\*${FORWARD_CODE}\\*|\\b901\\b`);

const PAPER =
  '(?:cccd|cmnd|can cuoc|ho chieu|so tiet kiem|mat (?:truoc|sau) (?:the|giay|can cuoc)|khuon mat|selfie)';

const OFFICE = '(?:bao hiem xa hoi|co quan thue|chi cuc thue|cong an|toa an|uy ban|phuong|dien luc|tong dai)';

/**
 * Patterns for lower-case text without accents and punctuation, because scam messages are written
 * both with and without Vietnamese accents. Each clause is read on its own.
 */
/** After "nhầm": a room, a house or a file went to the wrong place, not money. */
const WRONG_THING =
  '(?! (?:so )?(?:phong|nha|lop|ca|nhom|xe|san|file|hinh|mau|size|link)(?: (?:roi|nha|nhe|kia|nua)\\b|[.,!?]|$))';

const PATTERNS: Partial<Record<MessageSign, RegExp>> = {
  secret: anyOf(
    '(?:dua|gui|cho) (?:[a-z]+ ){0,3}(?:mat khau|pass(?:word)?) (?:truoc|cho (?:toi|em|minh|shop)|(?:de )?(?:minh|em|toi|shop) (?:kiem tra|check|vao))',
    '(?:gui|doc|chup|cho) (?:[a-z]+ ){0,4}day so (?:[a-z]+ ){0,3}(?:man hinh|vua|nhan|gui|may|dien thoai|tin nhan)',
    'read (?:me|us) the (?:\\d digit )?(?:code|number)|(?:give|send|tell) us the code',
    'sent (?:my|a|the) (?:[a-z]+ )?code to your (?:number|phone|email)|(?:update|correct|provide) your (?:[a-z]+ )?(?:payroll|bank|banking|direct deposit|billing|card) (?:[a-z]+ )?(?:details|information|info)',
    'code (?:was |is )?(?:[a-z]+ ){0,4}(?:to you|on your phone) (?:[a-z0-9]+ ){0,3}(?:mistake|accident)|forward (?:it|the code|that code) to me|(?:verify|confirm|enter) your (?:[a-z]+ )?(?:password|pin|passcode)',
    'read (?:out |me |us )?the (?:number|digits|code) (?:on|we|that|you)',
    '(?:whats?|send|give|tell|share|text|forward) (?:[a-z]+ ){0,3}(?:\\d digit )?code (?:[a-z]+ ){0,3}(?:sent|texted) (?:to )?you',
    'reply with (?:[a-z0-9]+ ){0,4}(?:code|pin)|(?:send|give|share|tell|confirm) (?:[a-z]+ ){0,6}(?:bank|card|account) details',
    '(?:chup|gui) (?:[a-z]+ ){0,4}the (?:ngan hang|atm|tin dung)',
    `(?:cung cap|cc|gui|soan|doc|dang ky|nhap|dien(?! thoai)|chup|khai bao|xac (?:nhan|minh)) (?:[a-z0-9]+ ){0,5}${SECRET}`,
    `cho (?:toi|em|minh|anh|chi|shop|ben) (?:[a-z0-9]+ ){0,4}${SECRET}`,
    '(?:otp|ma xac (?:thuc|nhan|minh)) (?:[a-z0-9]+ ){0,3}(?:gui|doc) (?:lai |sang |qua )?(?:cho )?(?:toi|em|minh|shop|ben)',
    'doc (?:[a-z]+ ){0,2}ma (?!(?:don|van|giam|khuyen|san|hang|so|buu|lop|phong)\\b)(?:[a-z0-9]+ ){0,3}cho (?:toi|em|e|minh|anh|chi|shop|ben)',
    'cho (?:toi|em|minh|ben em) (?:[a-z]+ ){0,6}ma (?:[a-z]+ ){0,2}(?:gui ve|ve) (?:may|dien thoai)',
    'gui ma (?:[a-z]+ ){0,6}doc (?:giup|cho|lai)|doc (?:[a-z]+ ){0,3}so tren the',
    'doc (?:[a-z]+ ){0,3}(?:\\d|ba|day|may) (?:chu )?so (?:[a-z]+ ){0,2}(?:gui|nhan|ve|(?:mat )?sau(?: the)?\\b|tren (?:the|man hinh|may))',
    '(?:tra loi|gui|doc|cung cap|chuyen tiep) (?:[a-z0-9]+ ){0,5}ma \\d (?:chu )?so',
    '(?:soan|doc|gui) (?:lai )?ma (?:vua|so|do|nay|ve(?= (?:cho|may|so|day|dien thoai|zalo)\\b)|gui)|(?:nhan|lay) (?:ho|giup|dum|gium) (?:(?:em|minh|toi|chau|con) )?(?:cai |mot )?ma (?!(?:don|van|giam|san|hang|buu|ve)\\b)|doc lai (?:[a-z]+ )?ma\\b|(?:reply|send|give) (?:[a-z]+ ){0,3}bank details',
    '(?:read|tell|give|send) me (?:[a-z]+ ){0,3}code(?! (?:review|base|file|sample|snippet))',
    'doc (?:[a-z]+ ){0,7}ma (?:[a-z]+ ){0,2}(?:toi|gui|ve|den|nhan duoc|hien) (?:[a-z]+ ){0,2}(?:may|dien thoai|tin nhan|zalo)',
    `(?:send|enter|give|tell|provide|share|confirm|read) (?:[a-z0-9]+ ){0,4}${SECRET}`,
  ),
  forward: anyOf(`${FORWARD_CODE} (?:sdt|so|84\\d+|0\\d+)`, '(?:ds|cu phap|doi sim) (?:[a-z0-9]+ ){0,6}901'),
  scan: anyOf(
    'quet (?:[a-z]+ ){0,3}(?:ma|qr) (?:[a-z0-9]+ ){0,6}(?:nhan (?:qua|thuong|tien|li xi|voucher|hoan)|hoan tien|binh chon|vote|bo phieu|xac (?:thuc|minh|nhan)|dang nhap|kich hoat|mo khoa|(?:xem|coi) (?:clip|anh|video|hinh|noi dung)|(?:giup|ho|dum) (?:minh|em|anh|chi|chau|con|toi|voi|nhe))',
    'quet (?:giup|ho|dum) (?:[a-z]+ ){0,4}(?:ma|qr)',
    '(?:nhan (?:qua|thuong|tien|li xi|voucher)|binh chon|dang nhap|xac (?:thuc|minh)|mo khoa) (?:[a-z0-9]+ ){0,6}quet (?:[a-z]+ ){0,2}(?:ma|qr)',
    'scan (?:[a-z]+ ){0,3}(?:code|qr) (?:[a-z0-9]+ ){0,5}(?:for me|claim|verify|vote|receive|unlock|log ?in|sign in|help|prize|gift)',
  ),
  papers: anyOf(
    '(?:gui|chup) (?:[a-z]+ ){0,2}(?:anh|hinh) (?:chup )?so (?:ho ngheo|ho khau|bao hiem|tiet kiem)',
    '(?:chup|gui) (?:[a-z]+ ){0,6}danh ba\\b',
    '(?:photo|picture|copy|scan) of your (?:id|passport|licen[cs]e|card)|passport copy|selfie with',
    `(?:gui|chup|quay|cho)(?: lai)? (?:giup |ho )?(?:cho )?(?:toi|em|minh|ben em|ben minh|chau|con|shop) (?:[a-z0-9]+ ){0,5}${PAPER}`,
    `(?:anh|chi|ban|bac|co|chu|ong|ba|phu huynh|khach|sinh vien|hoc sinh|moi nguoi|nguoi dan) (?:gui|chup) (?:[a-z0-9]+ ){0,5}${PAPER}(?!(?: [a-z0-9]+)* roi\\b)`,
    `^(?:(?:hay|vui long|can|phai|chi can) )?(?:gui|chup) (?!(?:lai|tra)\\b)(?:[a-z0-9]+ ){0,4}${PAPER}(?!(?: [a-z0-9]+)* roi\\b)`,
    `(?:chup|quay) (?:[a-z0-9]+ ){0,6}${PAPER} (?:[a-z0-9]+ ){0,4}(?:gui|cho|de) (?:[a-z]+ )?(?:toi|em|minh|ben|chau|con|xac)`,
    'gui (?:[a-z]+ ){0,2}anh chan dung|quay (?:ro |can )?(?:mat|can cuoc|cccd)\\b(?! (?:di|lai|ve|ra|vao|sang))|quet (?:[a-z]+ )?(?:can cuoc|cccd) (?:va|kem|cung)|cap nhat khuon mat',
    '(?:doc|cung cap|khai)(?! (?:giup|ho)\\b) (?:[a-z0-9]+ ){0,3}so (?:can cuoc|cccd|cmnd)',
    'vneid (?:[a-z0-9]+ ){0,4}ma qr|ma qr (?:[a-z]+ ){0,3}(?:vneid|can cuoc|cccd)',
    '(?:send|upload) (?:[a-z]+ ){0,5}(?:id card|passport|selfie|driving licen[cs]e)',
  ),
  blackmail: anyOf(
    'neu khong (?:thi )?(?:toi|tao|anh|em|tui) (?:se )?(?:gui|dang|tung|phat tan)|biet (?:ban|may|anh|chi|ong) ngoai tinh',
    '(?:release|leak|publish) (?:the|your|these|all) (?:[a-z]+ )?(?:photos?|videos?|pictures?)',
    '(?:phim|clip|video|anh|hinh) (?:nong|nhay cam|sex|rieng tu|khoa than) cua (?:ban|may|anh|chi|em|quy)|(?:muon |de )giu (?:the dien|danh du)|(?:bao ve|mat) danh du',
    '(?:tung|phat tan) (?:[a-z0-9]+ ){0,3}(?:clip|video|anh|hinh) (?:[a-z0-9]+ ){0,4}(?:len mang|cho (?:vo|chong|gia dinh|ban be|nguoi than|dong nghiep))',
    'khong tra (?:no |tien |het )?thi (?:[a-z]+ ){0,4}(?:dang|gui|bao) (?:[a-z]+ ){0,4}(?:len (?:mang|facebook|fb|nhom|hoi nhom)|cho (?:gia dinh|ban be|dong nghiep|cong ty))',
    'ghep (?:anh|hinh|mat) (?:[a-z]+ ){0,3}(?:dang|gui|tung|len mang)',
    '(?:clip|video|anh|hinh) (?:[a-z]+ ){0,3}(?:web den|web sex|web nguoi lon|phim nguoi lon)',
    '\\d+ ?(?:trieu|tr|cu) (?:[a-z]+ ){0,4}(?:huy|xoa) (?:[a-z]+ ){0,2}(?:clip|video|phim|anh|hinh)|khong muon (?:bi )?lo\\b',
    '(?:or|and|will|ill|we|i) (?:[a-z]+ )?(?:post|send|share|publish) (?:[a-z]+ ){0,3}(?:pictures?|photos?|videos?) of you\\b(?! (?:and|two|all|guys)\\b)',
    'hacked your|recorded you|(?:everyone|your (?:family|friends|contacts)) (?:will )?sees?',
    '(?:muon|de) (?:[a-z]+ )?xoa (?:[a-z]+ ){0,3}\\d+ ?(?:cu|trieu|tr|k)',
  ),
  login: anyOf(
    '(?:can|phai|hay) dang nhap (?:bang )?(?:facebook|zalo|google|gmail|email)|dang nhap (?:bang )?(?:facebook|zalo|google|gmail) de (?:xem|nhan|mo|binh chon|tai)',
    'nhap (?:[a-z]+ ){0,2}(?:so tai khoan|so the|so du|thong tin)|(?:bam|nhan|click|vao) (?:vao )?(?:duong )?link (?:[a-z]+ )?de (?:doi|cap|nhan|gia han|mo|huy|dang ky|kich hoat)',
    'renew (?:via|with|using|through|at) (?:this|the) (?:invoice|link|page)',
    'dang nhap lai (?:[a-z]+ ){0,3}(?:trang|link|day|duong dan)',
    '(?:log|sign) ?in with your (?:facebook|instagram|google|apple|zalo|email|tiktok|account)|secure your (?:account|mailbox|wallet)',
    '(?:confirm|verify) your (?:[a-z]+ )?(?:details|information|identity|address)|log ?in with (?:facebook|google|zalo)',
    'dang nhap(?! (?:thanh cong|la|bat thuong|trai phep)\\b)',
    'cap nhat',
    'xac (?:minh|thuc|nhan)',
    'bo sung (?:[a-z]+ )?(?:dia chi|thong tin|ho so)',
    'chuan hoa',
    'dong bo',
    'doi mat khau',
    'tra cuu|dien (?:[a-z]+ ){0,2}thong tin|khang nghi|binh chon|bo phieu|vote|cong noi',
    'lien ket (?:tai khoan|the|ngan hang|voi vneid)',
    '(?:huy|chan|khieu nai) (?:giao dich|dich vu|don|goi)|(?:muon|de) huy',
    'neu khong phai (?:la )?(?:ban|quy khach|chinh chu)',
    'sign in',
    'log ?in',
    'verify',
    'update your|(?:update|confirm) (?:within|address|details)',
    '(?:in(?:complete|correct)|wrong) address',
  ),
  app: anyOf(
    'mat khau giai nen|(?:tai|mo) (?:[a-z]+ ){0,3}bang may tinh (?:giup|ho|nhe|nha|de)',
    '(?<!(?:hoc|da|vua) )(?:cai(?: dat)?|tai(?: ve)?|install|download) (?:[a-z0-9]+ ){0,3}(?<!(?:qua|trong|tren|bang) )(?:ung dung|app|phan mem|file|tep|software)(?!(?: [a-z0-9]+){0,3} chua\\b)',
    'cai(?: dat)? (?:[a-z0-9]+ ){1,5}(?:theo|qua|tu|o|tai) (?:duong )?link',
    'gui (?:quy khach|ban|anh|chi|bac|co|chu) (?:[a-z]+ )?(?:ung dung|app)|(?:qua|tu|bang) (?:ung dung|app) (?:gui|dinh) kem',
    'chia se man hinh (?:dien thoai|ung dung ngan hang)|share your (?:phone )?screen',
    'mo man hinh (?:[a-z]+ ){0,2}cho (?:toi|em|minh|ben)',
    'apk',
    '(?:chau|em|toi|minh|de|cho) (?:[a-z]+ ){0,2}dieu khien (?:tu xa|may|dien thoai|man hinh)',
    'teamviewer|anydesk|ultraviewer',
  ),
  pay: anyOf(
    '\\bcoc (?:truoc )?\\d+|(?:thanh toan|chuyen khoan|ck|tra) truoc (?:\\d+|qua(?! app))(?! ngay)|(?:thanh toan|chuyen khoan|ck) ngay de|(?<!(?:anh|chi|em|minh|da|vua|me|bo) )coc giu (?!nhiet)(?:[a-z]+ ){1,2}\\d+ ?(?:k|tr|trieu|nghin|ngan)?|chuyen (?:du|het) tien (?:roi )?(?:em|minh|shop|ben em|toi) (?:se )?(?:gui|giao|ship|dua)',
    'pay (?:only )?by (?:bank )?transfer|no cash on delivery|(?:customs|courier) (?:is|are|has|have) (?:holding|held)|pay the \\d+ (?:[a-z]+ )?for me|(?:send|give|donate) (?:[a-z0-9]+ ){0,5}to this account',
    '(?:gui|ung ho|dong gop|chuyen) (?:[a-z]+ )?(?:vao|qua) (?:so )?(?:tai khoan|tk|stk) (?:nay|sau|duoi)',
    '(?:send|pay|wire|transfer) (?:[a-z0-9]+ ){1,6}to (?:the |my |our |this )(?:new|other) account(?! code)|pay \\d[\\d ]*(?:at|via|through|using) (?:the|this) link',
    'chua (?:thanh toan|dong|nop) (?:thue|cuoc|phi) (?:[a-z]+ ){0,2}\\d+|(?:gui|chuyen) \\d+ ?(?:trieu|tr|k|nghin|ngan) (?:qua|vao) (?:so )?tai khoan(?! (?:em|minh|con|anh|chi|ban|me|bo)\\b)',
    '(?:chuyen|ck) (?:khoan )?(?:roi |xong )?(?:anh|chi|em|ban|co|chu|bac) (?:dua|doi) (?:[a-z]+ ){0,2}tien mat',
    '(?:gift|play|steam|itunes|apple) cards? (?:are |is )?needed|scratch (?:them |it )?and send',
    '(?:chuyen khoan|ck|chuyen tien|coc) (?:la|xong la|cai la) (?:ship|giao|gui)',
    '(?:accidentally|mistakenly) (?:sent|paid|transferred) (?:you )?|(?:sent|paid) you (?:[a-z0-9]+ ){0,4}by (?:mistake|accident)',
    '\\bcoc (?:ngay|luon|lien|gap|truoc|giu cho)\\b',
    '(?:chuyen khoan|ck|chuyen tien|thanh toan) (?:xong|truoc) (?:[a-z]+ )?(?:moi )?(?:gui|giao|dua|nhan)',
    'phai mua (?:[a-z]+ ){1,6}\\d+ ?(?:k|tr|trieu|ngan|nghin)',
    '(?:only|just) (?:accept|take) (?:crypto|bitcoin|usdt|gift cards?)|pay (?:with|in|by) (?:crypto|bitcoin|usdt|gift cards?) only',
    'so tai khoan (?:cua (?:[a-z]+ ){1,3})?(?:(?:o |ben |phia )?duoi|nhu sau|la \\d)',
    '(?:dat|giu) (?:cho|lo|suat) \\d+ ?(?:trieu|tr|cu|k)\\b|\\d+ ?(?:trieu|tr|cu) (?:giu|dat) (?:cho|lo|suat)',
    'khong (?:ship|nhan|ho tro|giao) cod',
    'buy (?:me|us) (?:[a-z0-9]+ ){0,3}(?:steam|itunes|google play|apple|amazon|razer|gift) (?:gift )?cards?|unless you pay',
    'pay (?:a |an |the )?(?:\\d+ )?(?:[a-z]+ ){0,3}fee to (?:release|unlock|receive|claim|get|activate|withdraw)|pick up (?:some |a few )?gift cards|bank (?:account|details) (?:has|have) changed',
    'transfer (?:your|the) (?:balance|savings|funds)|need (?:help with|cash|money) (?:[a-z]+ ){0,3}(?:payment|lawyer|ticket|fee|hospital)|wire (?:back )?(?:the|me|us)|repay you|pay you back',
    'use gift cards?|gift cards? please|send (?:me )?(?:a )?(?:small )?gift|new (?:account|bank) (?:number|details)|(?:invoice|bill|fine|fee) (?:[a-z]+ ){0,4}paid (?:before|by|now|today|within)|pay (?:the )?(?:full amount|within|today|now)|send (?:the )?bail',
    '(?:redelivery|delivery|shipping|processing|small) (?:[a-z]+ )?(?:fee|charge) (?:of|is)|move your (?:savings|money|funds)|safe account|(?:send|transfer|lend|need|wire) (?:me )?\\d{2,}(?: (?:dollars|usd|pounds|euros|to|for|by|now|today|tonight)|$)|bank transfer only|help me with the (?:ticket|fee|bill|rent|visa)',
    '(?:gui|chuyen) (?:[a-z]+ )?(?:qua|vao) so (?:cua )?(?:con|em|chau|minh|anh|chi|toi|nay)\\b|(?:gui|dat|sam|dang) le (?:[a-z]+ )?\\d+',
    'can (?:gap )?\\d+ ?(?:k|tr|trieu|cu) (?:de )?(?:hoa giai|boi thuong|chuoc|lo lot|lo viec|phau thuat|mo gap|cuu)',
    'coc (?:truoc )?\\d+(?: ?(?:k|tr|trieu))? (?:em|shop|ben|minh|la|thi|de)\\b|dat truoc (?:mot )?nua(?: tien)?',
    '(?:dat|chuyen) coc(?!(?: [a-z0-9]+)* (?:roi|xong)\\b)|coc (?:truoc|giu (?:cho|phong|hang)|\\d+ ?(?:k|tr|trieu|giu|truoc))|lay coc|(?:bank|ck) coc|tam ung|ung (?:truoc|giup)|thu phi truoc|lay lai tien',
    'dua truoc cho (?:toi|em|minh|ben)|(?:trieu|tien) (?:de )?(?:boi thuong|bao lanh)',
    '(?:nop|dong) (?:giup|ho) (?:[a-z]+ )?(?:phi|thue)|chuyen khoan (?:truoc )?(?:\\d+ )?(?:de )?giu (?:cho|ve|phong)',
    '(?:dong|nop|chuyen|thanh toan) truoc (?:phi|\\d+(?: ?(?:k|tr|trieu|ngan|nghin)|$))',
    'gui (?:tam )?(?:cho )?(?:ban )?(?:con|chau) \\d+ ?(?:trieu|tr)|tra giup (?:[a-z]+ ){0,2}(?:tien|no|thue|phi)|thu xep tra|bat (?:nop|dong) \\d+',
    'chuyen (?:[a-z0-9]+ ){1,5}(?:vao|qua) so (?:cua )?(?:ban|nguoi)',
    '(?<!nguoi |di |len |hop |han |ky |\\d )(?:nop|dong) (?:phi|phat|tien(?! (?:hoc|quy|nha|dien|nuoc|com|an|sach)\\b)|thue)(?!(?: [a-z0-9]+)* roi$)|chuyen (?:tien )?vien phi',
    'ck (?:truoc|ngay|gap|vao|giup|ho)|chuyen (?:toan bo|het)(?: so)? tien (?:[a-z]+ ){0,2}(?:vao|sang|qua|den)',
    'phi (?:ship|van chuyen|luu kho|giai ngan|ho so|xu ly|bao hiem|hai quan|thong quan|giao lai|chuyen phat lai|giu (?:cho|hang)|tham gia|luat su)',
    'cho (?:em|minh|toi|anh|chi|con|chau|tao|tui|to) (?:muon|vay) (?:[a-z]+ )?\\d+',
    '(?<!(?:minh|to|tui|da|vua|se|duoc) )chuyen (?:khoan |tien )?(?:truoc|ngay|gap|vao|den|toi|qua|giup|ho)|vao so (?:tai khoan )?nay',
    '(?:chuyen|nap|gui)(?: khoan| tien)? nham\\b' + WRONG_THING,
    '(?:vui long|hay|yeu cau|can|phai|de nghi|giup|ho) (?:[a-z0-9]+ ){0,3}(?:chuyen (?:khoan|tien)|nap (?:tien|them(?! de (?:khong|tranh) gian doan)))',
    '(?<!da |vua )(?:dong|nop|nap|chuyen) (?:them )?\\d[\\d ]*(?:k|d|dong|vnd|nghin|ngan|trieu|tr|usd)',
    '(?<!(?:da|vua|em|e|minh|toi) )ck (?:them )?\\d+ ?(?:k|tr|trieu)(?!(?: [a-z0-9]+)* roi\\b)',
    '(?:vao|sang|qua) (?:so tai khoan|so tk|stk|tai khoan) moi|(?:nop|dong) (?:[a-z]+ )?qua (?:so )?(?:tai khoan|tk|stk) (?:em|toi|minh|ca nhan|nay)',
    'thanh toan (?:[a-z0-9]+ ){1,3}de (?:thong quan|nhan (?:hang|qua|don)|mo khoa)',
    'chuyen (?:vao |qua )?(?:so tk|so tai khoan|stk) nay|vao tai khoan (?:an toan|tam giu)',
    '(?:nop|dong|nap|chuyen) \\d+ (?:[a-z]+ )?de (?:mo khoa|kich hoat|rut|nhan|giai ngan)|\\d+ ?(?:k|tr|trieu) giu (?:cho|ve|phong|suat)',
    'chuyen (?:khoan )?lai (?:lan nua|mot lan|de (?:duoc |nhan )?(?:hoan|lay))|(?:sai|thieu) noi dung (?:chuyen khoan|nen)',
    'chuyen khoan trong(?: vong)? \\d+ ?(?:phut|gio|h)\\b',
    '(?:thanh toan|chuyen khoan|ck) (?:online |full |du |\\d+ )?truoc (?:moi|khi (?:gui|giao|nhan|ship)|de giu)',
    'thanh toan (?:ngay )?(?:trong|truoc) \\d+ ?(?:h|gio|phut)|(?:co san |vay )\\d+ ?(?:k|tr|trieu) khong',
    '(?<!(?:minh|to|tui|em) )chuyen khoan luon|dat truoc \\d+ ?(?:k|tr|trieu)|(?:dong|nop) (?:gap|(?:giup|ho) (?:[a-z]+ ){0,2}\\d+)',
    '(?<!(?:minh|to|tui|em|con) )(?:chuyen khoan|ck) (?:full|het|xong (?:em|minh|toi|shop|ben)|(?:cho )?(?:em|minh|toi|shop)(?!(?: [a-z0-9]+)* roi$))',
    '(?:the cao|the game|the dien thoai) (?:[a-z0-9]+ ){0,4}(?:gui|chup|doc) (?:[a-z]+ ){0,2}ma',
    '(?:giup do|ung ho|quyen gop) (?:[a-z0-9]+ ){0,8}(?:stk|so tai khoan)',
    '(?:me|bo|ba|ong|bac|co|chu|anh|chi|ban|vo|chong|quy khach) (?:hay |giup |nho |phai |can |vui long )?(?:gui|chuyen|nop|dong|tra) (?:[a-z]+ ){0,3}\\d+ ?(?:trieu|tr|phan tram|cu)\\b(?!(?: [a-z0-9]+)* roi\\b)',
    '(?:gui|chuyen) (?:cho )?(?:toi|tao) \\d+|(?:giup|ho|gium) (?:[a-z]+ )?tra (?:tien|no)|nho (?:[a-z]+ ){1,2}chuyen tien',
    '(?:yeu cau|can|phai) (?:dong|nop) (?:[a-z]+ ){0,2}(?:phi|tien)|(?:dong|nop) (?:le phi|vien phi)',
    'mua (?:giup|ho|gium) (?:[a-z]+ ){0,2}(?:\\d+ )?the (?:[a-z0-9]+ ){1,6}(?:chup|gui|doc)|(?:chuyen|ck) (?:khoan )?(?:cho )?(?:em|minh) mot nua',
    '(?:need|for|post) (?:[a-z]+ ){0,2}bail|bail money|(?:i|we) need (?:[a-z]+ ){0,2}money|pay (?:only )?\\d[\\d ]*to',
    'chuyen (?:[a-z0-9]+ ){0,4}(?:vo|sang) (?:so|stk|tai khoan) (?:cua|nay|ben|\\d+)|cho (?:toi|em|minh|chau) xin \\d+ ?(?:k|nghin|ngan|trieu|tr)|giu cho \\d+|chuyen (?:khoan )?(?:tien )?phi|chuyen tra (?:em|minh|toi|lai)',
    '(?:send|transfer|wire) (?:me |us )?\\d[\\d ]*(?:dollars|usd|euros?|pounds)?|need to pay (?:[a-z]+ ){0,3}(?:today|now|rent|bill)',
    '(?:gui|chuyen) tien gap|(?:tam long|ung ho|giup do) (?:[a-z]+ ){0,3}(?:gui )?ve so|coc online|thanh toan truoc (?:giao|nhan) sau|doi (?:boi thuong|tien chuoc)',
    '(?:nop|dong|nap) (?:them |truoc )?\\d+ (?:phan tram )?(?:de|moi|la) (?:duoc )?(?:mo|rut|nhan|kich hoat|giai ngan)|nap (?:[a-z]+ ){0,2}quy\\b|(?:gui|chuyen) tien cho (?:[a-z]+ ){1,5}(?<!(?:thang|tuan|hom|sang|chieu|toi|nam|dot) )nay(?! roi)',
    'needs? (?:[a-z]+ ){0,2}payment|processing fee|(?:only|just) (?:have to |need to )?pay (?:for )?(?:the )?(?:movers?|moving|shipping|delivery|postage)',
    '(?:recover|get back) (?:the |your )?(?:lost )?money|send (?:me )?(?:[a-z]+ )?money|transfer (?:the )?money|(?<!paid (?:the|a|my|our) )deposit(?! (?:the|a|my|that) (?:check|cheque)\\b)',
    'ung (?:tien|truoc|giup)(?: (?!truoc)[a-z]+){0,2} (?:mua|tien|cho)|mua (?:ho|giup|dum) (?:[a-z]+ )?\\d{2,} (?:thung|ket)|pay (?:[a-z0-9]+ ){1,5}(?:from|to) this (?:supplier|vendor|shop)',
    '(?:toll|balance|invoice|fine) (?:[a-z0-9]+ ){0,5}(?:overdue|outstanding|unpaid)|avoid (?:[a-z]+ ){0,2}(?:fees?|charges?|penalt(?:y|ies))|cover (?:only )?(?:the )?(?:shipping|delivery)',
    'pay (?:a|the) (?:[a-z]+ ){0,2}fee|customs fee|pay now|(?:unpaid|outstanding) (?:toll|duty|fee|balance)|pay (?:a|my) bill for me',
    'pay [\\d ]+(?:usd |dollars |eur )?to (?:release|unlock|receive|claim|unblock)',
    '(?:pay|send|transfer|buy|get|gui|chuyen|nap) (?:[a-z0-9]+ ){0,4}(?:bitcoin|btc|usdt|gift cards?)',
  ),
  receipt: anyOf(
    // The money is late: "tiền về trễ", "mai mới nhận được", "chưa nổ loa".
    'tien (?:[a-z0-9]+ ){0,5}(?:cham|tre)\\b|tien treo(?! tren)',
    '(?:tien|tieng|phut|mai|lat|chut|ngay|hom|\\d+ ?p) (?:[a-z0-9]+ ){0,5}(?:moi|se|sau) (?:[a-z0-9]+ ){0,2}(?:ve (?:tai khoan|tk)|vao (?:tai khoan|tk)|len|noi|nhay|bao(?! (?:nhieu|lau))|nhan duoc tien)',
    'tien (?:[a-z0-9]+ ){0,5}(?:moi|se|sau) (?:[a-z0-9]+ ){0,2}(?:ve|vao)|(?:ban|shop|chi|anh) moi nhan duoc(?! hang)',
    'chua (?:kip |thay )?(?:noi|nhay|no loa|cap nhat|bao(?! (?:gio|cao|hiem|lau)))|(?:tien|thong bao) (?:[a-z]+ ){0,2}chua (?:ve|vao|len)|khong (?:thay )?bao (?:co|tien)',
    '(?:ngan hang|bank|he thong|mang) (?:[a-z]+ ){0,3}(?:loi|bao tri|nghen|cham|tre|dang xu ly|(?:khong|nghi) lam viec)|loi lien ngan hang|app (?:[a-z]+ ){0,2}(?:loi|nghen) (?:[a-z]+ ){0,3}(?:khong|chua) (?:thay )?bao',
    // The goods come first: "cho em nhận hàng trước".
    '(?:giao|xuat|ship|(?:nhan|lay|gui|dua) (?:hang|do|may|xe)) (?:[a-z]+ ){0,2}truoc(?! (?:\\d|tet|ngay|gio|khi|thu))',
    // Too much was sent, or to the wrong account.
    '(?:chuyen|ck|ban|bam|gui)(?: khoan| tien)? (?:[a-z]+ ){0,2}(?:du|thua|nham)\\b(?! (?:[a-z0-9]+ ){0,6}(?:hoi vien|thanh vien))' +
      WRONG_THING,
    'ben (?:ban|shop|anh|chi|em) (?:chua|khong) (?:thay|nhan|co)|(?:show|arrive|release)(?:d|s)? (?:[a-z]+ ){0,3}(?:after|once) you ship|(?:payment|transfer|money) (?:[a-z]+ ){0,3}(?:pending|delayed|on hold)|(?:paid|sent) (?:[a-z]+ ){0,2}too much|send (?:me )?back the (?:extra|difference)',
  ),
  hide: anyOf(
    '(?:bo me|ba me|gia dinh|vo|chong|nguoi nha) khong can biet',
    '(?:dont|do not) call (?:mum|mom|dad|the police|your)|keep (?:it|this) between us|between us',
    '(?:dont|do not) (?:tell|say anything to) (?:mum|mom|dad|your|my|the)',
    '(?:khong|dung)(?: duoc)? (?:noi|ke|tiet lo|bao|cho) (?:[a-z0-9]+ ){0,3}(?:ai|gia dinh|nguoi than|nguoi nha|nguoi khac|ngan hang|con cai|con chau)|(?:khong|dung)(?: duoc)? (?:cup|ngat) may(?! lanh)',
    'giu (?:bi mat|kin)|bi mat (?:chuyen an|dieu tra)',
    '(?:do not|dont|never) tell (?:anyone|your (?:family|bank))|keep (?:this|it) secret',
  ),
  relative: anyOf(
    '(?:bo|me|ba|ong) (?:chau|con) (?:nho|bao) (?:chu|co|bac|anh|chi) (?:den |qua |toi )?don\\b',
    'its your (?:grandson|granddaughter|son|daughter|nephew|niece)|its me (?:mum|mom|dad|grandma|grandpa)|crashed (?:the|my) car',
    'im in (?:jail|custody|hospital|trouble)|in jail',
    'your (?:grandson|granddaughter|son|daughter|husband|wife|mother|father|mom|dad|mum) (?:[a-z]+ ){0,4}(?:accident|arrested|hospital|jail|custody)',
    'doi so (?:moi|dien thoai|roi)|dung (?:tam |nho )?(?:may|dien thoai|so) (?:cua )?(?:ban|nguoi)|so (?:dien thoai )?moi cua (?:con|em|anh|chi|minh|chau|sep|bo|me|co|thay)',
    '(?:mat|hong|hu) (?:dien thoai|dt)|dien thoai (?:(?!nen )[a-z]+ )?(?:hong|hu|mat|(?:roi|rot) (?:xuong |vao )?nuoc)',
    '(?:me|bo|ba|con|em|anh|chi|chau|minh) (?:[a-z]+ ){0,2}dung so nay',
    'dang (?:o )?cap cuu|bi tai nan',
    '(?:my|is a) new number|text me on this number|my phone (?:fell|died|broke|is broken)|temporary number|(?:lost|dropped|broke) my phone|had an accident',
  ),
  official: anyOf(
    '(?:call|contact|phone) (?:microsoft|apple|google|windows) (?:support|help)|(?:detected|found) (?:a |[a-z0-9]+ )?virus(?:es)? on your',
    '(?:toi|em|minh|chau) (?:o |ben |la ben |goi tu )(?:phong chay|pccc|quan ly thi truong|ve sinh an toan)',
    'press \\d (?:to|and) (?:speak|talk|be connected)|speak (?:to|with) an agent',
    'speak (?:with|to) (?:the |a |our )?(?:[a-z]+ )?officer|talk to (?:this|the) admin',
    '(?:this is|calling from|we are) (?:your |the )?(?:bank|police|microsoft|irs|tax office|fraud team|customs)|(?:microsoft|apple|bank|fraud) (?:support|team) at this number',
    '(?:noi chuyen|lam viec) voi can bo|cuoc goi (?:[a-z]+ ){0,2}(?:tu|cua) (?:toa an|cong an|vien kiem sat)',
    'khai bao (?:[a-z]+ ){0,3}qua (?:zoom|zalo|video|dien thoai)',
    '(?:toi|em|anh|chi|minh|day|chau|con) la (?:can bo|cong an|(?:cuc )?canh sat|toa an|nhan vien|dieu tra vien|kiem sat vien|giao dich vien)',
    'an ninh mang (?:ho tro|tiep nhan|xu ly)|truy vet (?:dong )?tien|thu hoi (?:[a-z]+ ){0,2}tien (?:[a-z]+ )?(?:bi|da) (?:lua|treo|mat)|thu hoi tien treo',
    'can bo (?:phuong|xa|thue|cong an|dieu tra|phu trach|[a-z]+ [a-z]+ [a-z]+ qua)',
    '(?:lien he|gap|goi|zalo|so) (?:can bo|nhan vien(?! (?:bao hanh|giao|sua|phuc vu|bao ve))|dieu tra vien)|can bo huong dan|co quan dieu tra|vien kiem sat',
    'nhan vien (?:nha mang|ngan hang|viettel|vinaphone|mobifone|dien luc|buu dien|bao hiem) (?:[a-z]+ )?day|phoi hop (?:dieu tra|voi cong an)|noi (?:may )?(?:toi|voi|sang) (?:cong an|toa an|co quan)|bam phim \\d (?:de )?(?:gap|noi|nghe|lien he)',
    '(?:em|toi|minh|chau) (?:goi tu |la )?(?:ben |tu )(?:nha mang|ngan hang|viettel|vinaphone|mobifone|dien luc|buu dien|bao hiem|thue)',
    `(?:ben ${OFFICE} (?:[a-z]+ )?day|goi tu (?:ben )?${OFFICE})`,
    '(?:ho so|vneid|can cuoc|cccd) (?:[a-z0-9]+ ){0,6}(?:sai (?:thong tin|lech)|chua (?:duoc )?dong bo|thieu (?:thong tin|qua trinh|giay to))',
    '(?:this is|i am|im) (?:[a-z]+ ){0,3}(?:officer|police|support team)',
  ),
  threat: anyOf(
    '(?:account|card|wallet|profile) (?:has been |is |was )(?:[a-z]+ )?(?:limited|restricted|flagged)',
    '(?:dang |con )?no (?:cuoc|thue bao|tien (?:dien|nuoc|mang|cuoc)|phi) (?:[a-z0-9]+ ){0,4}\\d+ ?(?:k|tr|trieu|nghin|ngan)',
    'se bi tieu huy|(?:de |se )?khong (?:bi )?(?:lap ho so|khoi to|truy cuu)(?! (?:xin|vay|du|hoc|nha))|hoa giai (?:[a-z]+ ){0,4}ho so',
    'thi dung trach|bi han che (?:giao dich|chuc nang|tinh nang)',
    '(?:ngung|dung|cat|tam dung) (?:chi tra|tro cap|luong huu|huong|quyen loi)|(?:the|so) (?:[a-z]+ ){0,4}(?:sap|da) het (?:gia tri|hieu luc)',
    '(?:so du|tai khoan) (?:[a-z]+ ){0,5}ve (?:0|khong)\\b|neu khong (?:nang cap|xac (?:minh|thuc)|cap nhat)',
    '(?:mailbox|inbox|storage) is (?:almost |nearly )?full|(?:whatsapp|zalo|facebook|account|mailbox|password|apple id|icloud) (?:will expire|expires (?:today|tonight|in))',
    '(?:electricity|power|water|gas|service|line|phone|number|internet) (?:[a-z]+ ){0,2}(?:be|being) (?:disconnected|shut off|cut off|terminated)|(?:log|sign) ?in from (?:a |an )?(?:new|unknown|unrecogni[sz]ed) (?:device|location|browser)',
    'social security number (?:was|is|has been) (?:[a-z]+ )?(?:used|suspended|linked|compromised)|used in a crime|charged (?:[a-z]+ )?\\d+ for (?:[a-z0-9]+ ){0,3}(?:renewal|subscription|protection|antivirus|membership)',
    '(?:delete|close|disable|suspend) your (?:[a-z]+ )?(?:account|page|profile)|illegal items|crime scene|reported your (?:[a-z]+ )?account',
    '(?:avoid|end up in|take you to) (?:court|jail|prison|arrest)|final notice|data (?:leak|breach)',
    '(?:account|computer|phone|device|money) is (?:at risk|infected|compromised|hacked)|you owe (?:[a-z]+ ){0,2}(?:tax(?:es)?|fines?|debts?)|(?:officers?|police) (?:are|is) on (?:their|the|his|her) way',
    '(?:number|benefits|licen[cs]e|id) (?:has been |is |was )(?:suspended|blocked)|suspicious activity|(?:unusual|new|unrecogni[sz]ed) (?:sign|log) ?in (?:attempt )?(?:to|on|from)|(?:avoid|prevent) (?:[a-z]+ ){0,3}(?:suspension|losing access)|warrant (?:out )?(?:for|on|against)|cut off (?:in|within|today|tonight)',
    '(?:co|chua|phat hien) (?:[a-z]+ )?(?:chat cam|ma tuy)',
    '(?:can cuoc|cccd|so dien thoai|sim) (?:[a-z]+ ){0,5}(?:dung ten|mo|dang ky) (?:[a-z]+ ){0,2}(?:cong ty|tai khoan|khoan vay|sim|thue bao)|no thue \\d+',
    'khong phai (?:[a-z]+ ){1,4}(?:goi|bam|lien he) (?:[a-z]+ ){0,2}(?:so nay|so duoi|so ben duoi)',
    'nha (?:ban|anh|chi|minh|con) (?:[a-z]+ )?(?:sap|dang) co (?:tang|han|dai han|hoa)|(?:giai|dinh) (?:van )?han\\b',
    '(?:bi|tam)(?: tam)? khoa|khoa (?:tai khoan|tk|sim|thue bao|dich vu|the(?! (?:thao|duc|chat|hinh)))',
    'phong toa|dong bang|dinh chi|vo hieu hoa|thu hoi(?! (?:(?:so )?(?:von|tien)|\\d+))|thiet bi (?:khac|la(?= (?:dang|vua|da|vao)|$))',
    // A planned outage names its hours or the repair: "tạm ngừng cấp nước từ 13h đến 15h".
    '(?:(?:ngung|cat) (?:cung cap|dien|nuoc|lien lac|dich vu)|(?:se|tam) (?:bi )?(?:tam )?(?:ngung|dung) (?:cap (?:dien|nuoc)|giao dich|hoat dong))(?! (?:[a-z]+ ){0,2}(?:tu \\d+[a-z]*(?: \\d+)? den|(?:de|phuc vu) (?:[a-z]+ )?(?:sua|bao (?:tri|duong)|nang cap)))|hang cam|chua chinh chu',
    'chuyen (?:[a-z]+ ){0,4}thi hanh an|cuong che',
    'tru (?:tien |phi |\\d[\\d ]*(?:k|nghin|ngan|trieu|tr|d) )?(?:hang|moi) thang|(?:hang|moi) thang (?:[a-z]+ ){0,3}bi tru|tu (?:dong )?(?:gia han|dang ky) (?:goi )?(?:hoi vien|thanh vien)',
    'lien quan (?:(?:toi|den) )?(?:[a-z]+ ){0,3}(?:duong day|ma tuy|toi pham|vu an)',
    'bi khoi to|khoi to (?:vu an|bi can)|lenh (?:bat|kham xet|khoi to)|bat giam|tam giam|vu an|truy na',
    'trieu tap|rua tien|vi pham (?:phap luat|tieu chuan|chinh sach|ban quyen|giao thong|toc do|trat tu)|se bi xoa|se (?:bi )?mat (?:tai khoan|tk|nick)|xu phat|muc phat|phat nguoi|thanh toan (?:[a-z]+ ){0,3}bi tu choi|(?:chua|khong) nop phat|no (?:xau|qua han)',
    '(?:buu pham|buu kien|kien hang|don hang) (?:[a-z]+ ){0,3}bi (?:tam )?giu|bi tich thu|bi dang nhap (?:tu|o|boi|tren)|co nguoi (?:[a-z]+ ){0,2}(?:dang nhap|vao tai khoan)',
    'cong ty (?:[a-z]+ )?(?:doi|thu hoi) no|nguoi tham chieu|tra no thay|tra thay (?:trong|ngay|truoc)|khong tra (?:[a-z]+ ){0,3}goi (?:[a-z]+ ){0,2}(?:ho hang|nguoi than|co quan|cong ty)',
    'bien mat|bi (?:[a-z]+ ){0,2}bao cao|bien ban (?:[a-z]+ ){0,3}(?:chua|xu ly|vi pham)|(?:dang|vua|da) dung (?:can cuoc|cccd|the|tai khoan|ten|so) (?:[a-z]+ )?cua (?:ban|anh|chi|bac|ong|ba|quy khach)',
    '(?:nhiem|dinh|co) (?:\\d+ )?(?:con |loai )?(?:virus|ma doc)|khong (?:the )?gia han|gia han khong',
    'account (?:[a-z]+ ){0,2}restricted|with your (?:account|card)|(?:has|have) (?:a )?virus',
    'dang nhap (?:tren|tu|o|bang) (?:[a-z]+ ){1,3}la$|if you did not (?:authori[sz]e|make|order|request)|if (?:this|it) (?:was|is)(?: not|nt|n t) you',
    'dang nhap la (?:vao|o|tu|tren)|tu dong tru \\d+[a-z0-9]*|or lose your|(?:car crash|accident) (?:[a-z]+ ){0,6}payment',
    '(?:account|card) (?:[a-z]+ ){0,3}(?:locked|suspended|blocked|closed)|will be (?:permanently )?(?:blocked|locked|disabled|suspended|terminated)|payment (?:has |was |is )?(?:been )?(?:failed|declined)|(?:account|membership|subscription) (?:is |has been |was )?(?:put )?on hold|(?:membership|subscription) (?:has |is |was )?expired|payment (?:could not|couldnt|cannot|can not) be processed|arrest warrant|money laundering|legal action',
  ),
  easyMoney: anyOf(
    '(?:muon|thue) (?:[a-z]+ )?(?:tai khoan|tk) (?:[a-z]+ ){0,2}(?:nhan|chuyen) tien|(?:keo|ho|phim) lenh|cung lai \\d{2,}$|tri (?:khoi|dut diem|tan goc)|(?:cam ket|bao|dam bao) (?:chua )?khoi|(?:uong|dung) (?:[a-z0-9]+ ){0,5}(?<!chua )khoi han(?! (?:roi|luon roi))|lieu trinh (?:[a-z0-9]+ ){0,4}giam|khoi (?:[a-z]+ ){0,3}(?:tan goc|vinh vien)|(?:theo doi|doc trom|xem trom|hack) (?:[a-z]+ )?(?:tin nhan|zalo|facebook|dien thoai) (?:[a-z]+ ){0,2}(?:vo|chong|nguoi yeu|nguoi khac)',
    'cures? (?:[a-z]+ ){1,4}(?:for good|forever|completely|permanently)|(?:complete|miracle) cure|(?:be|become) our brand ambassador|(?:sticker|ad|advert) on your car|(?:mail|send) you a (?:check|cheque) first',
    '(?:gui|chuyen|send) [\\d ]+ ?(?:eth|btc|bitcoin|usdt|bnb|sol) (?:[a-z0-9]+ ){0,8}(?:nhan|get|receive)',
    '(?:help|assist) (?:me )?(?:to )?transfer (?:it|the (?:money|funds))|\\bwidow\\b.* million|late husband|trustworthy person|\\binheritance\\b|next of kin',
    'cap lo\\b|(?:so|cau) lo (?:chuan|vip|dep)|(?:danh|choi) (?:so |lo )?de\\b|(?:cho|xin) so de\\b(?! (?:thi|tai|bai|xuat|an|cuong)\\b)|(?:3|ba) cang|bach thu',
    '(?:double|triple) your (?:money|crypto|bitcoin|btc|eth|usdt|deposit|investment)|guaranteed (?:[a-z0-9]+ ){0,3}(?:returns?|profits?|income)|vay (?:[a-z]+ ){0,3}lai (?:suat )?0|(?:nhan|lam) giao dich (?:ho|giup)|(?:chi can|moi ngay) (?:[a-z0-9]+ ){0,3}the atm',
    'trading (?:academy|signals?|platform|expert|mentor)|signals? channel|never work again',
    '(?:put in|invest|deposit) \\d+ (?:[a-z]+ ){0,3}(?:take out|get(?: back)?|earn|receive) \\d+|withdrawal any ?time|(?:earn|make|profits?|returns?) (?:[a-z]+ )?\\d+ (?:weekly|daily|monthly|(?:a|per) (?:day|week|month))|(?:zero|no) risk',
    '(?:doubled?|tripled?) (?:their|your|my) (?:money|savings|deposit)|(?:crypto|trading|investment|signal) group|paid daily|daily pay|part ?time (?:job|work)?(?: |$)(?:[a-z0-9]+ ){0,8}(?:online|whatsapp|telegram|from home)|(?:rate|review|like) (?:hotels|products|videos|apps)',
    'never loses|(?:guide|teach|show) you (?:[a-z]+ ){0,4}(?:trad(?:e|ing)|invest|start with|earn)',
    '(?:thap|re) hon (?:gia )?thi truong|suat noi bo|nha cai|nap (?:lan )?dau (?:[a-z]+ )?(?:nhan|tang|x)|nguoi choi moi|khong can von',
    '(?:gui|chuyen) nho (?:[a-z0-9]+ ){0,4}(?:qua|vao) (?:tai khoan|tk|stk)|chuyen tiep (?:[a-z]+ )?(?:giup|ho|cho)(?! (?:file|thu|mail|tin|anh))',
    '(?:tuyen|tim|lam) mau nhi|thu hoi (?:[a-z]+ )?tien (?:treo|bi lua|da mat|lua dao)|dung ten (?:[a-z]+ ){0,2}tai khoan|chuyen khoan (?:[a-z]+ ){0,3}hoan (?:lai|tien)|(?:thung|va ?li) (?:tien|do la)',
    'viec nhe|luong cao(?! hon)|cong tac vien|ctv|(?<!(?:trong|bo|canh|bong|doa|cay|vuon|tang|mau) )hoa hong|tuyen (?:[a-z]+ ){0,6}tai nha|viec lam tai nha|lam nhiem vu|chot don',
    'kiem (?:them )?(?:thu nhap|tien)|thu nhap (?:[a-z]+ ){0,2}\\d+|viec (?:lam )?online|loi nhuan|hoan von',
    'cam ket (?:lai|sinh loi)|lai (?:suat )?\\d+ (?:moi|mot|hang) (?:thang|tuan|ngay)|(?:thay|chuyen gia) (?:[a-z]+ )?doc lenh|nhan lai \\d+ ?(?:k|tr|trieu)',
    '(?:moi (?:ngay|gio|tuan|thang)|phut) (?:[a-z0-9]+ ){0,4}(?:nhan|kiem) (?:ve |duoc )?\\d+|kiem (?:them )?\\d+ (?:\\d+ ?)?(?:k|tr|trieu)|kiem them \\d+ ?(?:k|tr|trieu) moi|(?:doc|theo|danh|vao) lenh (?:[a-z]+ )?(?:chuyen gia|thay)|(?:nguoi|chi|anh) (?:[a-z]+ )?lai \\d+ ?(?:tr|trieu)',
    'nap thu \\d+ ?(?:k|tr|trieu)\\b|(?:dau tu|san) (?:[a-z]+ ){0,3}lai (?:lam|cao|khung)',
    'luong \\d+ ?k (?:moi |mot )?ngay|\\d+ (?:a|per) day|part time job',
    'nhan \\d+ ?(?:k|d|nghin|ngan) (?:moi |mot )?(?:luot|nhiem vu|bai|video|danh gia)|x ?\\d+ (?:tai khoan|von)',
    '\\d+ video \\d+ ?k|xem video (?:[a-z]+ ){0,3}(?:kiem|nhan) tien',
    '(?:like|tha tim) (?:[a-z]+ )?(?:video|tiktok|youtube|bai)',
    'vay (?:nhanh|online|tin chap|duoc duyet)|khong (?:can )?the chap|khong can chung minh (?:thu nhap|tai chinh)|nhan (?:ho|giup|dum) (?:(?:em|minh|toi|anh|chi) )?\\d+ ?(?:tr|trieu)|giai ngan|duyet (?:[a-z]+ ){0,2}(?:han muc|the) (?:the )?tin dung',
    '(?:mua|thue|muon) (?:lai )?(?:tai khoan|tk|the) (?:ngan hang|atm)|cho thue (?:tai khoan|tk)\\b',
    '(?:nhom|room|group) (?:[a-z]+ ){0,2}(?:chung khoan|dau tu|co phieu|crypto|coin)|khuyen nghi (?:ma|co phieu)',
    'dau tu (?:[a-z0-9]+ ){0,8}loi \\d+|(?:nhom|minh|em|anh) loi \\d+|nhom kin|vay (?:[a-z]+ )?lai (?:suat )?\\d+',
    'danh gia (?:[a-z0-9]+ ){0,8}\\d+ ?k|\\d+ ?k (?:moi|mot|1) (?:[a-z]+ )?danh gia|(?:can(?! cuoc)|tuyen|vi tri|trung tuyen) (?:[a-z]+ ){0,6}tai nha(?! van hoa)',
    '(?:co phieu|chung khoan) mien phi|ho (?:ma|lenh)',
    'keo (?:thom|(?:[a-z]+ ){0,3}chac thang)|thua (?:thay|ben (?:em|minh)) den',
    '(?:theo doi|follow|tuong tac) (?:[a-z]+ ){0,2}\\d+ (?:kenh|trang|bai)|von \\d+ ?(?:trieu|tr) (?:[a-z0-9]+ ){0,6}(?:thanh|duoc|lai) \\d+|chuyen gia (?:[a-z]+ ){0,2}kem|xoa no xau',
    '\\d+ (?:usd |dollars )?(?:a day|daily|per day)|remote job',
    '(?:vao|bo|nap|goi) (?:von )?\\d+ ?(?:trieu|tr|k|cu) (?:[a-z0-9]+ ){0,4}(?:rut|nhan|lai|lay|thu|ve) (?:[a-z]+ ){0,2}\\d+',
    '(?:tuyen|luong) (?:[a-z0-9]+ ){0,6}(?:campuchia|cambodia|myanmar|tam giac vang)|(?:campuchia|myanmar) (?:[a-z0-9]+ ){0,3}luong \\d+',
    'dat phong (?:[a-z]+ ){0,3}ao\\b|xong don (?:nao )?tra tien',
    'sinh loi|(?:loi nhuan|lai|loi|tien) gap (?:doi|ba|\\d+)|cho vay (?:[a-z]+ ){0,3}(?:khong lai|lai thap)',
    '(?:made|earned) (?:over )?\\d+ (?:dollars |usd )?(?:this|last|in a) (?:week|month|day)|trading crypto',
    '(?:earn|make) \\d+ (?:a|per) (?:day|week)|work from home|easy job|commission|guaranteed (?:profit|return)s?',
  ),
  prize: anyOf(
    '(?:ban|quy khach|khach hang) (?:[a-z]+ ){0,2}duoc hoan \\d+[a-z]*|(?:tang|trao) (?:xe lan|may tro thinh|may do huyet ap)',
    'giving away (?:free )?(?:\\d+|iphones?|phones?|cars?|cash|money)|(?:share|forward) (?:this|it) (?:[a-z]+ )?to \\d+',
    '(?:ban|quy khach|khach hang|tai khoan) (?:[a-z]+ ){0,5}trung (?:voucher|coupon|ma giam|phieu mua)',
    '(?:selected|chosen) to (?:receive|win|get)|inherited \\d[\\d ]*(?:million|thousand|dollars|usd)',
    '(?:number|you|name|email) (?:was|were|has been|have been) (?:picked|chosen|drawn)|(?:leave|donate|give|share) (?:[a-z0-9]+ ){0,4}million',
    '(?:ban|quy khach|bac|ong|ba|co|chi|anh) duoc nhan \\d+ ?(?:ty|trieu|tr)|nha nuoc (?:cho|tang|ho tro) \\d+',
    '(?:thue bao|khach hang|so) may man|may man trung|duoc tang (?:[a-z0-9]+ ){1,6}mien phi',
    've so (?:[a-z]+ ){0,2}trung|trung (?:thuong|giai|doc dac|\\d+ (?:chiec|xe|cay vang|chi vang|iphone)|(?:xe|iphone)(?= )|\\d+ ?(?:ty|trieu|tr))|nhan (?:qua|thuong)|phan (?:qua|thuong)(?! la\\b)|qua tang|tri an|(?<!hoac )hoan (?:tien|thue)|duoc hoan (?:lai )?\\d+|nhan (?:duoc )?(?:\\d+ )?voucher',
    'duoc (?:nhan )?ho tro \\d+(?!(?: [a-z0-9]+)* roi\\b)|nhan lai \\d+ (?:phi|tien)|diem thuong(?! (?:o|cua) (?:lop|truong))|tro cap|tang (?:ban|quy khach|ngay|mien phi)',
    '(?:ban|quy khach|anh|chi) duoc (?:lua )?chon|duoc chon (?:ngau nhien|tham gia|nhan)|(?:khao sat|tra loi) (?:[a-z0-9]+ ){0,8}nhan|nhan ngay (?!mai|tai|ca)|(?:quyen|huong|nhan) thua ke|(?:thuong|qua) cho khach|nhan ma (?:qua|thuong|uu dai)|quet (?:ma|qr)(?: qr)? (?:nay )?de nhan(?! (?:hang|phong|ban|xe|tien|ve|giay|wifi))',
    'you (?:have been|are|were) (?:randomly )?selected|inherit(?:ance)?',
    'you(?: have|ve)? won|(?:number|you|email) won|lottery|prize|free gift|(?<!\\b(?:we|i) (?:just |finally )?(?:got|received) (?:[a-z]+ ){0,2})refund(?:ed)?|reward(?:s| points)?',
  ),
  stranger: anyOf(
    '(?:soldier|army|navy|oil rig|widow) (?:[a-z]+ ){0,6}(?:gold|trust|overseas|kind)|someone (?:[a-z]+ ){0,3}likes you|box of gold',
    '(?:muon|duoc|cho|minh|ket ban) (?:[a-z]+ ){0,2}lam quen(?! (?:voi )?(?:cong|viec|moi|lop|truong|may|cach))|lam quen (?:nhe|nha|voi (?:ban|em|anh|chi))',
    '(?:luu|nhan|goi) nham so (?:[a-z0-9]+ ){0,12}lam ban|(?:minh|toi|em|anh) (?:muon )?lam ban (?:nhe|nha|voi (?:ban|em|anh|chi))',
    'tim (?:nguoi|ban) (?:[a-z]+ ){0,2}(?:tam su|nghiem tuc|tri ky)',
    'send you (?:a|some) (?:[a-z]+ )?(?:box|package|parcel|gift)|give me your address|(?:hello|hi) (?:my )?dear\\b',
    'wrong number|lets be friends|get to know you',
  ),
  moveChat: anyOf(
    'nhom (?:kin )?(?:telegram|tele|whatsapp)',
    '(?:ket ban|add|lien he|nhan tin|inbox|ib|lh|qua|vao(?: nhom)?|tham gia|join|contact|message)(?: us| me)? (?:[a-z0-9]+ ){0,3}(?:zalo|telegram|tele|whatsapp|viber)(?! roi\\b)',
    '(?:zalo|telegram|tele|whatsapp|viber) (?:0|84)\\d{8,9}',
  ),
  hurry: anyOf(
    'giu (?:[a-z]+ ){0,2}\\d+ phut|trong(?: vong)? \\d+ ?(?:h|gio|tieng|phut|ngay)|truoc \\d{1,2} ?(?:h|gio)|sau \\d+ ?(?:h|gio|phut)',
    '(?:trong|ngay|het) hom nay|khan cap|lap tuc|vao ngay|(?:chi )?con \\d+ (?:suat|phut|gio|tieng)',
    'sap het han|qua han|han chot|lan cuoi',
    'within \\d+ (?:hours|minutes|days)|immediately|urgent(?:ly)?|expires? (?:today|soon)|final notice',
  ),
};

/**
 * Worth pointing out only in a message that also asks for money: a relative in hospital is news in a
 * family, and the usual story of a scammer.
 */
const PATTERNS_WITH_MONEY: Partial<Record<MessageSign, RegExp>> = {
  blackmail: anyOf(
    '(?:vo|chong|gia dinh|bo me|sep) (?:[a-z]+ )?(?:[a-z]+ ){0,2}biet (?:chuyen|viec)|khong (?:den|toi) tay',
    '(?:clip|video|hinh(?: anh)?|nhung anh|buc anh) (?:[a-z]+ ){0,2}(?:nhay cam|nong|khoa than|sex|rieng tu)',
    'quay (?:lai|man hinh) (?:[a-z]+ ){0,4}(?:cuoc goi|video)',
    '(?:nude|intimate|private|recorded) (?:[a-z]+ ){0,2}(?:photo|picture|video)s?',
  ),
  hide: anyOf(
    '(?:khong|dung)(?: duoc)? (?:noi|ke|bao|goi) (?:[a-z0-9]+ ){0,3}(?:vo|chong|bo|me)',
    '(?:do not|dont) tell (?:mum|mom|dad|grandpa|grandma)',
  ),
  relative: anyOf(
    'mat vi|danh nhau|bi giu (?:o|tai|lai)|hoa giai|(?:me|bo|ba|con|vo|chong|em) (?:[a-z]+ )?(?:benh|om) nang',
    '(?:bi|vua|gay) (?:[a-z]+ )?(?:nga|tai nan)|cap cuu|phau thuat|mo gap|nhap vien|(?:o|nam) (?:o )?benh vien',
    'cong an (?:bat|giu)|bi (?:bat|tam giu)|(?:o|len|den) (?:don )?(?:cong an|canh sat)|don cong an',
    '(?:khong|chua) (?:nghe may|goi duoc|lien lac)|la ban (?:hoc |than )?cua',
    'in jail|in hospital|arrested|accident',
  ),
};

/** What someone waits for anyway is only worth pointing out when a link offers it. */
const PATTERNS_WITH_LINK: Partial<Record<MessageSign, RegExp>> = {
  bait: anyOf(
    '(?:video|clip|anh|hinh|bai viet) (?:[a-z]+ ){0,3}(?:co phai|phai|la|giong) (?:la )?(?:ban|cau|may|ong|ba|chi|anh|em)(?: phai)? (?:khong|ko|k|ha|a|vay|qua)\\b',
    '(?:nhin|trong) giong (?:ban|cau|may)\\b|(?:ban|cau|may) (?:[a-z]+ ){0,3}trong (?:video|clip|anh|hinh) nay',
    '(?:xem|biet) (?:thu )?(?:ai|nhung ai) (?:vua |da |hay |dang )?(?:xem|vao|ghe|theo doi|chan|huy ket ban)',
    '(?:noi xau|boc phot|dang tin) (?:[a-z]+ ){0,2}(?:ban|cau|em|anh|chi) (?:tren|o|kia|ne|day)\\b|(?:lo|full) clip|clip (?:nong|hot(?! trend)|full|(?:[a-z]+ )?khong che)',
    'is (?:this|that) (?:really )?you(?= in\\b|$)|(?:you|your) (?:[a-z]+ ){0,3}in this (?:video|photo|picture)|(?:see|find out|know|check) who (?:[a-z]+ )?(?:viewed|visited|blocked|views|visits) (?:you|your)|(?:said|posted) (?:[a-z]+ ){0,3}about you',
  ),
  prize: anyOf(
    'li xi|thuong tet|(?:muc|tien) thuong|(?:nhan|goi|dang ky) (?:[a-z]+ ){0,3}ho tro|(?:quy|goi|tien|muc) (?:[a-z]+ ){0,2}ho tro|0 dong|luong huu',
  ),
};

/** An excuse about the bank only matters from someone who has paid and wants the goods now. */
const PATTERNS_WITH_GOODS: Partial<Record<MessageSign, RegExp>> = {
  receipt: anyOf(
    '(?:lien )?ngan hang|napas|bank|cho duyet|dang xu ly|khong keu|(?:chua|khong|k|ko|chang) (?:thay|co|nhan)(?: duoc)?(?: tien| thong bao)?(?! (?:shop|hang|tra|ai|gi)\\b)',
    '(?:mai|lat|chut|toi|chieu|sang|dau tuan) (?:[a-z0-9]+ ){0,2}tien (?:[a-z]+ )?(?:vao|ve|toi|co|len)',
  ),
};

/** Before a request, these turn it into the usual advice of a bank: "KHONG cung cap OTP cho bat ky ai". */
const ADVICE_NOT_TO =
  /(?:(?<!\bneu )\bkhong(?! phai)|\bchua bao gio|\bnever|\bdo not|\bdont|\bnot)(?: [a-z]+){0,8} ?$|\bdung ?$/;

/**
 * Without accents these read like quite other words: "đồng bằng", a plain, like "đóng băng", to freeze,
 * or "thử hỏi", just ask, like "thu hồi", to take back. Where the message was typed with accents, they
 * have to be the ones that were meant.
 */
const MEANT: ReadonlyArray<readonly [plain: string, ...meant: string[]]> = [
  ['dong bang', 'đóng băng'],
  ['thu hoi', 'thu hồi'],
  ['dinh chi', 'đình chỉ'],
  ['phong toa', 'phong toả', 'phong tỏa'],
  ['vu an', 'vụ án'],
  ['qua tang', 'quà tặng'],
  ['nhan qua', 'nhận quà'],
  ['nhan thuong', 'nhận thưởng'],
  ['phan qua', 'phần quà'],
  ['phan thuong', 'phần thưởng'],
  ['trung thuong', 'trúng thưởng'],
  ['tri an', 'tri ân'],
  ['tam ung', 'tạm ứng'],
  ['dong tien', 'đóng tiền', 'truy vết dòng tiền'],
  ['dong phat', 'đóng phạt'],
  ['dong phi', 'đóng phí'],
  ['hoa hong', 'hoa hồng'],
  ['cai tep', 'cài tệp'],
  ['dung huong', 'dừng hưởng'],
  ['bach thu', 'bạch thủ'],
  ['so trung', 'số trúng'],
  ['quay mat', 'quay mặt'],
];

/** Also "chuyện", a story, and "chuyến", a trip, for "chuyển"; "khoa", a ward, for "khoá". */
const OTHER_WORD: Partial<Record<MessageSign, RegExp>> = {
  pay: /^chuy[ếệ]n(?!\p{L})/iu,
  threat: /^khoa(?!\p{L})/iu,
};
const HAS_ACCENTS = /[à-ỹđ]/i;

/** A bank's message that carries the code itself, rather than asking for one. */
const CARRIES_CODE = anyOf('(?:otp|ma xac (?:thuc|nhan|minh)|code) (?:[a-z]+ ){0,8}\\d{4,8}');

/** A note of what already happened to an account, where "chuyen tien" is only the reference. */
const BALANCE_NOTE = /(?:^|\s|:)[+-] ?\d{1,3}(?:[.,]\d{3})+ ?(?:vnd|đ|d)/i;

/** Public advice about scams describes the very things looked for here. */
const PUBLIC_ADVICE = anyOf(
  'canh giac|khuyen cao|nhieu doi tuong|(?:ba con|moi nguoi) (?:[a-z]+ )?(?:can than|de phong)|beware',
);

/** Whoever says that money is late says first that it was sent. */
const SAYS_PAID = anyOf(
  'bill|bien lai|uy nhiem chi|receipt|(?:have|already|has) paid|payment (?:has been )?sent|(?:paid|sent) (?:you )?too much|(?:da|vua|lo(?: tay)?) (?:chuyen|bam nham|quet|ck|thanh toan|ban tien)|(?:chuyen(?: khoan)?|ck|thanh toan|ban tien|gui tien|tra(?: tien)? qua|quet ma) (?:[a-z0-9]+ ){0,5}(?:roi|xong)|chuyen (?:khoan |tien )?(?:du|thua|nham) (?:[a-z0-9]+ ){0,4}\\d+ ?(?:k|tr|trieu)|ck r',
);

const WANTS_GOODS = anyOf(
  '(?:giao|ship)(?! (?:dich|luu|thong|vien|xe))|(?:gui|nhan|lay|xuat|dua|cho|giu) (?:[a-z]+ ){0,1}(?:hang|do|may|xe|phong)|lay (?:[a-z]+ ){0,3}(?:luon|di)|di truoc|(?:lam|may|cho) (?:[a-z]+ )?luon|(?:hand|release|collect|pick up|send) (?:[a-z]+ ){0,2}(?:goods|items?|parcel)',
);

const PLANNED_WORK = anyOf(
  'bao tri|khu vuc|cat (?:dien|nuoc) (?:[a-z]+ ){0,3}tu \\d+(?: ?[a-z0-9]+){0,4} den \\d+h?',
);
const OFFICIAL_STORE = anyOf('(?<!khong co )(?:tren|tu|on|from) (?:the )?(?:app ?store|google play|ch play)');
const PROTECTED_THING = anyOf(SECRET, 'ma|the|thong tin');

/** The message speaks of a link or QR code that was not copied along with it. */
const LINK_ELSEWHERE = anyOf(
  'ma qr|qr code|mo (?:thiep|qua|thu moi) nay|(?:bam|nhan|click|truy cap|vao|theo|tai|qua) (?:vao |theo )?(?:duong )?link|link (?:nay|sau|duoi|ben duoi)|duong dan|(?:bam|click) (?:vao day|tai day|de)|(?:dien|dang ky|xem|cap nhat|tra cuu|nhan|khieu nai|kiem tra|khang nghi) (?:[a-z0-9]+ ){0,4}tai day|nhan vao day|dang nhap (?:bang |qua )?(?:facebook|fb|zalo|google|telegram) (?:[a-z]+ ){0,3}(?:vote|binh chon|bau|nhan (?:qua|thuong))',
  '(?:click|tap|open|follow|at|on|via|using|through) (?:on )?(?:the|this) link|(?:click|tap) (?:here|below)|(?:update|confirm|verify|pay|check|view|see) (?:it |them |your [a-z]+ )?here|(?:log|sign) ?in with your (?:facebook|instagram|google|tiktok)',
);

/** Fewer words than this are a note next to a link, not a message to read closely. */
const MIN_WORDS = 5;

/** Whether {@link text} is long enough to be a message, rather than a name or a link typed wrong. */
export function isMessage(text: string): boolean {
  return text.trim().split(/\s+/).length >= MIN_WORDS;
}

/** The signs in {@link text}. A link alone, or with a few words, only has signs of its own. */
export function messageSigns(text: string): MessageSign[] {
  return readMessage(text).signs;
}

/** A part of the message as it was written, in three: the words a sign was seen in, and what stands around them. */
export interface SignQuote {
  readonly before: string;
  readonly words: string;
  readonly after: string;
}

export type SignQuotes = Partial<Record<MessageSign, SignQuote>>;

/** The signs in {@link text} with what they were seen in, to show next to them on this device only. */
export function readMessage(text: string): { signs: MessageSign[]; quotes: SignQuotes } {
  const links = findWrittenLinks(text);
  const quotes = wordSigns(text, links);
  const inWords = MESSAGE_SIGNS.filter((sign) => quotes[sign] !== undefined);
  return { signs: [...linkSigns(links), ...inWords], quotes };
}

/** What stands out in how links are written, which the server cannot tell from the address alone. */
export function linkSigns(links: readonly string[]): MessageSign[] {
  return links.some((link) => hasNameBeforeHost(unwrapLink(link))) ? ['nameBeforeHost'] : [];
}

/** Stands for a link that was taken out of the message. */
const LINK_MARK = '\uE000';

function wordSigns(text: string, links: readonly string[]): SignQuotes {
  let rest = readableText(text).replaceAll(LINK_MARK, ' ');
  for (const link of links) {
    // The words of a link are for the scan. Links typed without a scheme are found with one.
    rest = rest
      .replaceAll(link, ` ${LINK_MARK} `)
      .replaceAll(link.replace(/^https:\/\//, ''), ` ${LINK_MARK} `);
  }
  const asWritten = rest
    // A mail breaks its lines in the middle of a sentence.
    .replace(/(?<![.!?;:,…\s])[^\S\n]*\n(?=\p{Ll})/gu, ' ')
    .split(/[\n!?;,…]+|\.(?!\w)|[.:](?=\s)/)
    .map((written) => ({ written, clause: plainWords(written), read: plainWords }))
    .filter(({ clause }) => clause !== '');
  const written = asWritten.map(({ clause }) => clause).join(' ');
  if (written.split(' ').length < MIN_WORDS || PUBLIC_ADVICE.test(written)) {
    return {};
  }
  // A chat full of short forms is read twice: as it stands, and with the words they stand for.
  const spelledOut = CHAT_WORDS.test(written)
    ? asWritten.map((item) => ({ ...item, clause: spellOut(item.clause), read: spelledWords }))
    : [];
  const clauses = [...asWritten, ...spelledOut];
  const whole = clauses.map(({ clause }) => clause).join(' ');

  const leadsSomewhere = links.length > 0 || LINK_ELSEWHERE.test(whole);
  const isExplained: Partial<Record<MessageSign, boolean>> = {
    secret: CARRIES_CODE.test(whole),
    login: !leadsSomewhere,
    forward: !DIALS_FORWARD.test(rest),
    pay: BALANCE_NOTE.test(rest),
    receipt: !SAYS_PAID.test(whole),
    app: OFFICIAL_STORE.test(whole),
    threat: PLANNED_WORK.test(whole),
  };
  const quoteOf = (sign: MessageSign, pattern: RegExp | undefined): SignQuote | undefined => {
    if (pattern === undefined || isExplained[sign] === true) {
      return undefined;
    }
    for (const { written, clause, read } of clauses) {
      if (!pattern.test(clause)) {
        continue;
      }
      let tries = 0;
      for (const match of clause.matchAll(new RegExp(pattern, 'g'))) {
        tries += 1;
        if (tries > MAX_TRIES) {
          break;
        }
        const before = clause.slice(0, match.index);
        const isAdvice =
          sign === 'secret' || sign === 'app' || sign === 'login'
            ? ADVICE_NOT_TO.test(before)
            : // "Khong cho ai biet ma OTP" protects the reader; "khong noi voi ai" isolates them.
              sign === 'hide' && PROTECTED_THING.test(clause);
        if (isAdvice) {
          continue;
        }
        const quote = excerpt(written, before, match[0], read);
        if (!HAS_ACCENTS.test(written) || !saysSomethingElse(sign, quote.words)) {
          return quote;
        }
      }
    }
    return undefined;
  };
  const asksForMoney = quoteOf('pay', PATTERNS.pay) !== undefined;
  const wantsGoods = WANTS_GOODS.test(whole);
  const quotes: SignQuotes = {};
  for (const sign of MESSAGE_SIGNS) {
    const quote =
      quoteOf(sign, PATTERNS[sign]) ??
      (asksForMoney ? quoteOf(sign, PATTERNS_WITH_MONEY[sign]) : undefined) ??
      (leadsSomewhere ? quoteOf(sign, PATTERNS_WITH_LINK[sign]) : undefined) ??
      (wantsGoods ? quoteOf(sign, PATTERNS_WITH_GOODS[sign]) : undefined);
    if (quote !== undefined) {
      quotes[sign] = quote;
    }
  }
  // Everyday messages have deadlines too.
  return Object.keys(quotes).join() === 'hurry' && !leadsSomewhere ? {} : quotes;
}

/** How many places in one clause are looked at for a sign, when the first ones turn out to say something else. */
const MAX_TRIES = 5;

/** Whether {@link words}, from a message typed with accents, only looks like a sign without them. */
function saysSomethingElse(sign: MessageSign, words: string): boolean {
  const written = words.normalize('NFC').toLowerCase();
  const plain = plainWords(written);
  return (
    OTHER_WORD[sign]?.test(written) === true ||
    MEANT.some(
      ([looksLike, ...meant]) =>
        plain.includes(looksLike) && ![looksLike, ...meant].some((spelling) => written.includes(spelling)),
    )
  );
}

const MAX_QUOTE_WORDS = 18;
const MAX_WORD_LENGTH = 40;

/**
 * At most {@link MAX_QUOTE_WORDS} words of {@link written}, from shortly before {@link match}, which was
 * found in its plain words after {@link before}. Letters are counted rather than words, because plain
 * words join letters that were written apart ("o t p").
 */
function excerpt(written: string, before: string, match: string, read: (word: string) => string): SignQuote {
  const words = written.trim().split(/\s+/);
  const from = letterCount(before);
  const to = from + letterCount(match);
  let first = 0;
  let last = 0;
  let seen = 0;
  for (const [at, word] of words.entries()) {
    if (seen >= to) {
      break;
    }
    const letters = letterCount(read(word));
    if (letters > 0 && seen <= from) {
      first = at;
    }
    if (letters > 0 && seen < to) {
      last = at;
    }
    seen += letters;
  }

  const start = Math.max(0, Math.min(first - 3, words.length - MAX_QUOTE_WORDS));
  const end = start + MAX_QUOTE_WORDS;
  const shown = (from: number, to: number) =>
    words
      .slice(from, Math.min(to, end))
      .map((word) => (word.length > MAX_WORD_LENGTH ? `${word.slice(0, MAX_WORD_LENGTH)}…` : word))
      .join(' ')
      .replaceAll(LINK_MARK, '(link)');
  return {
    before: `${start > 0 ? '… ' : ''}${shown(start, first)}`.trim(),
    words: shown(first, last + 1),
    after: `${shown(last + 1, words.length)}${end < words.length ? ' …' : ''}`.trim(),
  };
}

/** Words that only a Vietnamese chat has, where a lone "e" or "c" is a person. */
const CHAT_WORDS = anyOf('ko|dc|stk|ck|tk|ib|trc|nha|nhe|oi');

const SHORT_FORMS: Readonly<Record<string, string>> = {
  a: 'anh',
  b: 'ban',
  c: 'chi',
  ck: 'chuyen khoan',
  dc: 'duoc',
  e: 'em',
  gd: 'giao dich',
  ko: 'khong',
  m: 'minh',
  ng: 'nguoi',
  nt: 'nhan tin',
  r: 'roi',
  stk: 'so tai khoan',
  tk: 'tai khoan',
  trc: 'truoc',
};

function spellOut(plain: string): string {
  return plain
    .split(' ')
    .map((word) => (Object.hasOwn(SHORT_FORMS, word) ? SHORT_FORMS[word] : word))
    .join(' ');
}

const spelledWords = (written: string) => spellOut(plainWords(written));

function letterCount(plain: string): number {
  return plain.replaceAll(' ', '').length;
}

/** Whole words only: a match never begins or ends inside another word. */
function anyOf(...patterns: string[]): RegExp {
  return new RegExp(`\\b(?:${patterns.join('|')})\\b`);
}

/** Letters of other alphabets that look like Latin ones, in lower case. */
const LOOK_ALIKES: Readonly<Record<string, string>> = {
  ...{
    а: 'a',
    в: 'b',
    е: 'e',
    і: 'i',
    к: 'k',
    м: 'm',
    н: 'h',
    о: 'o',
    р: 'p',
    с: 'c',
    т: 't',
    у: 'y',
    х: 'x',
  },
  ...{ α: 'a', ο: 'o', ρ: 'p', τ: 't' },
};

/**
 * Lower case, no accents, single spaces: "Cung cấp mã OTP!" becomes "cung cap ma otp". So do the ways
 * around a filter: "O.T.P", "0TP", and letters of a decorative font or another alphabet.
 */
function plainWords(text: string): string {
  return text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\p{M}'’]/gu, '')
    .replace(/đ/g, 'd')
    .replace(/[α-ωа-яі]/gu, (letter) => LOOK_ALIKES[letter] ?? letter)
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\b(?:[a-z0] ){2,}[a-z]\b/g, (letters) => letters.replaceAll(' ', ''))
    .replace(/\b0tp\b/g, 'otp')
    .replace(/\bza lo\b/g, 'zalo');
}
