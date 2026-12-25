import { describe, expect, it } from 'vitest';

import { findLinks } from '@/features/scanner/findLinks';

describe('findLinks', () => {
  it('reads a list of bare domains, one per line, whatever their endings', () => {
    expect(findLinks('khoa.de\nexample.io\r\nvcb.icu')).toEqual([
      'https://khoa.de',
      'https://example.io',
      'https://vcb.icu',
    ]);
  });

  it('returns a text that is one full link exactly as it was pasted, but for a name before its host', () => {
    const link = 'https://login.example.com.evil.invalid/a,b).?next=https://other.invalid/';

    expect(findLinks(link)).toEqual([link]);
    expect(findLinks(`  ${link}\n`)).toEqual([link]);
    expect(findLinks(link.replace('//', '//user:pw@'))).toEqual([link]);
  });

  it.each([
    [
      'Viettel: thue bao cua quy khach sap bi khoa, truy cap https://viettel-xacthuc.com de xac minh',
      ['https://viettel-xacthuc.com'],
    ],
    // No scheme, as in many scam messages, with and without Vietnamese accents.
    [
      'VCB: TK bi khoa. Truy cap vcb-xacthuc.top/dang-nhap. LH 19001234',
      ['https://vcb-xacthuc.top/dang-nhap'],
    ],
    ['Quý khách trúng thưởng, nhận quà tại (shopee-tri-an.vip) ngay hôm nay!', ['https://shopee-tri-an.vip']],
    ['TRUY CAP VIETCOMBANK-XACTHUC.TOP DE MO KHOA', ['https://VIETCOMBANK-XACTHUC.TOP']],
    ['Link:bit.ly/3xYz9 nhe', ['https://bit.ly/3xYz9']],
    ['Dang nhap 789.club nhan 50k', ['https://789.club']],
    // Two links copied without a space between them, but not a link that another one carries.
    ['https://a.top/1https://b.top/2', ['https://a.top/1', 'https://b.top/2']],
    ['https://a.top/go?to=https://b.top/2', ['https://a.top/go?to=https://b.top/2']],
    // Browsers read a backslash as a slash.
    ['Vao http:\\\\vcb-otp.top\\kh nhe', ['http://vcb-otp.top/kh']],
    [
      'Vao vcb-xacthuc.lol hoac vietinbank88.hair, vcb-otp.unknown nhe',
      ['https://vcb-xacthuc.lol', 'https://vietinbank88.hair', 'https://vcb-otp.unknown'],
    ],
    ['Nhom t.me/abc va s.id/xyz', ['https://t.me/abc', 'https://s.id/xyz']],
    // Broken schemes, typed by mistake or to get past filters.
    [
      'Mo https:// vcb-xacthuc.top/a hoac http//vcb-otp.top',
      ['https://vcb-xacthuc.top/a', 'https://vcb-otp.top'],
    ],
    // A sentence that starts right after the link does not become part of its host.
    ['Truy cap vcb-xacthuc.com.Quy khach luu y', ['https://vcb-xacthuc.com']],
    ['Truy cập https://vcb-xacthuc.com.Nếu không, tài khoản sẽ bị khóa', ['https://vcb-xacthuc.com']],
    [
      'Xem “https://example.invalid/a”, [mở](https://example.invalid/b)',
      ['https://example.invalid/a', 'https://example.invalid/b'],
    ],
  ])('finds the link in %j', (text, links) => {
    expect(findLinks(text)).toEqual(links);
  });

  it.each([
    ['hxxps://vcb-xacthuc[.]top/dang-nhap', ['https://vcb-xacthuc.top/dang-nhap']],
    ['hXXp[:]//login.vcb-xacthuc(.)com[.]vn', ['http://login.vcb-xacthuc.com.vn']],
    ['vcb-rewards[.]com', ['https://vcb-rewards.com']],
    ['https[:]//vcb-xacthuc.top/a', ['https://vcb-xacthuc.top/a']],
    [
      'Cảnh báo: đừng bấm vcb-xacthuc[dot]top, hxxp://vtb-otp{.}vip/a nhé',
      ['https://vcb-xacthuc.top', 'http://vtb-otp.vip/a'],
    ],
    // The host stays whole, as anywhere else.
    ['https://vietcombank.com.vn[.]evil.top/a', ['https://vietcombank.com.vn.evil.top/a']],
    ['Danh sách [.] và (dot) không phải link', []],
  ])('reads a link that someone wrote so that no app opens it: %s', (text, expected) => {
    expect(findLinks(text)).toEqual(expected);
  });

  it.each([
    ['Vào vcb-xacthuc . top để nhận quà', 'https://vcb-xacthuc.top'],
    ['Vào vcb-xacthuc .top để nhận quà', 'https://vcb-xacthuc.top'],
    ['Vào vietcombank .com .vn nhé', 'https://vietcombank.com.vn'],
    ['Vào congthuong . com nhé', 'https://congthuong.com'],
    ['Vào vcb-xacthuc chấm top để nhận quà', 'https://vcb-xacthuc.top'],
    ['Vào vietcombank chấm com chấm vn nhé', 'https://vietcombank.com.vn'],
    ['Vào 𝘃𝗰𝗯-𝘅𝗮𝗰𝘁𝗵𝘂𝗰.𝘁𝗼𝗽 để nhận quà', 'https://vcb-xacthuc.top'],
    ['Vào 203.0.113.5/login ngay nhé', 'http://203.0.113.5/login'],
  ])('reads the link written past a filter in %j', (text, link) => {
    expect(findLinks(text)).toEqual([link]);
  });

  it.each([
    'Mai mình đi ăn . Live stream lúc 8h nha',
    'Nha truong . Shop ban do an vat',
    'Cô giáo chấm top 3 bài hay nhất',
    'Phiên bản 1.2.3.4/5 của app',
    'Hàng về lúc 8h . Link gửi sau nhé',
    'Lấy hàng ở kho-2 . shop mở tới 9h',
    'Còn size m-l . Shop giao nhanh',
    'Bán iphone15 . Store ở quận 1',
    'Hãng chuyenphat . top 1 cả nước',
    'Combo2 . App giảm giá',
  ])('finds no link in %j', (text) => {
    expect(findLinks(text)).toEqual([]);
  });

  it('gives the address inside a link that Facebook wrapped', () => {
    const wrapped = 'https://l.facebook.com/l.php?u=https%3A%2F%2Fvcb-xacthuc.top%2Fa&h=AT0abc';

    expect(findLinks(wrapped)).toEqual(['https://vcb-xacthuc.top/a']);
    expect(findLinks(`Xem ${wrapped} hoặc vcb-xacthuc.top/a nhé`)).toEqual(['https://vcb-xacthuc.top/a']);
  });

  it('reads accents typed as separate characters', () => {
    expect(findLinks('Truy cập vcb-xacthuc.com.Nếu không sẽ bị khóa'.normalize('NFD'))).toEqual([
      'https://vcb-xacthuc.com',
    ]);
  });

  it('returns every distinct link, so a genuine one cannot hide a suspicious one', () => {
    const text =
      'Vietcombank (https://vietcombank.com.vn) thong bao: xac minh tai vcb-xacthuc.top/a, https://vcb-xacthuc.top/a;https://b.invalid/x';

    expect(findLinks(text)).toEqual([
      'https://vietcombank.com.vn',
      'https://vcb-xacthuc.top/a',
      'https://b.invalid/x',
    ]);
  });

  it.each([
    ['vietcombank.com.vn.evil.top', ['https://vietcombank.com.vn.evil.top']],
    ['vietcombank.com.vn@evil.top/login', ['https://evil.top/login']],
    ["https://vietcombank.com.vn'@evil.top/x", ['https://evil.top/x']],
    ['https://vietcombank.com.quy:x@evil.top', ['https://evil.top']],
    ["vietcombank.com.vn'@x@evil.top", ['https://evil.top']],
    ['vietcombank.com.vn,evil.top/x', ['https://vietcombank.com.vn', 'https://evil.top/x']],
    ['https://vietcombank.com.vn,evil.top/x', ['https://vietcombank.com.vn', 'https://evil.top/x']],
    ['vietcombank.com.vn!%2eevil.top', ['https://vietcombank.com.vn!%2eevil.top']],
    ['vietcombank.com.vn_.evil.top', ['https://vietcombank.com', 'https://evil.top']],
    ['vietcombank.com.vn。evil.top', ['https://vietcombank.com.vn.evil.top']],
    ['vietcombank.com.vn\u200B.evil.top', ['https://vietcombank.com.vn.evil.top']],
    // Phones open these whole, whatever the letter case or script of the ending.
    ['vietcombank.com.vn.De', ['https://vietcombank.com.vn.De']],
    ['https://vietcombank.com.Xin', ['https://vietcombank.com.Xin']],
    ['vietcombank.com.онлайн', ['https://vietcombank.com.онлайн']],
    ['https://vietcombank.com.xn--80asehdb', ['https://vietcombank.com.xn--80asehdb']],
  ])('does not cut %j down to the genuine name in it', (link, links) => {
    expect(findLinks(`xem ${link} nhe`)).toEqual(links);
  });

  it('lists the host that a browser would open, whatever stands in front of it', () => {
    const opensEvil = (link: string) => {
      const url = URL.parse(/^https?:/i.test(link) ? link : `https://${link}`);
      return url !== null && /(?:^|\.)evil\.top$/.test(url.hostname);
    };
    const pieces = [
      ...'!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~。…“👉',
      '',
      '\u200B',
      '\u00AD',
      '%2e',
      '.LH',
      '.com',
      '-a',
    ];
    const hidden: string[] = [];
    for (const start of ['vietcombank.com.vn', 'https://vietcombank.com.vn']) {
      for (const first of pieces) {
        for (const second of pieces) {
          for (const end of ['evil.top', '.evil.top/x', 'x@evil.top', ':1@evil.top/x']) {
            const text = start + first + second + end;
            const links = findLinks(`xem ${text} nhe`);
            if (links.length > 0 && opensEvil(text) && !links.some(opensEvil)) {
              hidden.push(text);
            }
          }
        }
      }
    }

    expect(hidden).toEqual([]);
  });

  it.each([
    ['Vao abc-vay.vn👉nhan 50k, abc-vay.vn...nhanh len', ['https://abc-vay.vn']],
    ['Truy cap https://vcb-xacthuc.com,nhap OTP', ['https://vcb-xacthuc.com']],
    ['Vay nhanh tai vaynhanh247.app,1.500.000d/thang', ['https://vaynhanh247.app']],
    ['Truy cap abc-vay.vn.0987654321 de duoc ho tro', ['https://abc-vay.vn']],
    ['{"url":"https://abc-vay.vn","email":"hotro@abc-vay.vn"} nhe', ['https://abc-vay.vn']],
  ])('drops the words that touch the link in %j', (text, links) => {
    expect(findLinks(text)).toEqual(links);
  });

  it('keeps an address carried in the query with the link around it', () => {
    expect(findLinks('mo example.com/go?q=https://evil.top/login nhe')).toEqual([
      'https://example.com/go?q=https://evil.top/login',
    ]);
    expect(findLinks('gui a@b.unknown?u=https://evil.top/login nhe')).toContain(
      'https://b.unknown?u=https://evil.top/login',
    );
    expect(findLinks('TP.HCM/x?u=https://evil.top/login nhe')).toEqual(['https://evil.top/login']);
  });

  it('counts a site name next to a full link of that site once', () => {
    expect(findLinks('VnExpress.net: tin moi https://vnexpress.net/tin-1.html')).toEqual([
      'https://vnexpress.net/tin-1.html',
    ]);
  });

  it.each([
    'Tai khoan cua ban da bi khoa.De mo khoa lien he 19001234.No tien se bi phat',
    'Tài khoản đã bị khóa.Vui lòng gọi tổng đài TP.HCM trước 12.5.2026, phí 1.500.000d v.v.',
    'Danh sach.Top 10 ban nhan qua.Shop mo cua 8.30',
    'Tang 50k.nhan ngay 8-3.chuc mung quy khach tai Q1.TP.HCM/HN, Q.GV/Q.12 trong dip COVID-19.De phong',
    'Lien he hotro@vietcombank-cskh.com hoac file hoadon-12.pdf, VNeID-2.0.apk',
    'hoadon.pdf',
    'VNeID.apk',
    'https:// ',
    '',
  ])('finds no link in %j', (text) => {
    expect(findLinks(text)).toEqual([]);
  });

  it('accepts any plausible domain when it is the whole text', () => {
    expect(findLinks(' vcb-xacthuc.unknown/login ')).toEqual(['https://vcb-xacthuc.unknown/login']);
    expect(findLinks('khoa.de')).toEqual(['https://khoa.de']);
    expect(findLinks('not-a-url')).toEqual([]);
    expect(findLinks('name@example.com')).toEqual([]);
    expect(findLinks('Viet cho mailto:name@example.com?subject=a nhe')).toEqual([]);
    expect(findLinks('https://mailto:a@evil.top/x')).toEqual(['https://evil.top/x']);
  });

  it('stays fast on long text without spaces', () => {
    const started = performance.now();
    for (const piece of ['(', 'a', 'a-', 'a.', '@', 'a@', 'a=', '.aà', 'https:/', '. a', 'a.vn,']) {
      findLinks('x ' + piece.repeat(20_000));
    }

    expect(performance.now() - started).toBeLessThan(2_000);
  });
});

describe('a link written to get past a filter', () => {
  it.each([
    'vcb-uudai(chấm)com',
    'Vào vcb-uudai (chấm) com nhé',
    'vcb-uudai [.] com',
    'vcb-uudai dot com',
    'Truy cap vcb-uudai cham com nha',
    'vcb-uudai•com',
    'Vào vcb-uudai,com để nhận quà',
    '**vcb-uudai.com**',
  ])('is found in "%s"', (text) => {
    expect(findLinks(text)).toEqual(['https://vcb-uudai.com']);
  });

  it.each([
    'Thầy cô chấm vn bài rồi',
    'The dot com bubble',
    'Mua áo,com nhé',
    'Đồ ăn•nước uống•com chiên',
    'Bữa trưa (chấm) thi',
    'Email a@vcb-uudai(chấm)com',
  ])('is not made up from "%s"', (text) => {
    expect(findLinks(text)).toEqual([]);
  });

  it('leaves the emphasis of a chat app out of a link', () => {
    expect(findLinks('Xem *https://qua-tang.top/a* nhé')).toEqual(['https://qua-tang.top/a']);
  });
});
