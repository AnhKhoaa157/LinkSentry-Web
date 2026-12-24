import { describe, expect, it } from 'vitest';

import { readSender } from '@/features/scanner/senderAddress';

describe('readSender', () => {
  it.each([
    ['support@vcb-xacthuc.top', 'vcb-xacthuc.top'],
    ['  mailto:No.Reply+1@Mail.Example.COM. ', 'mail.example.com'],
    ['"Vietcombank" <no-reply@vcb.example>', 'vcb.example'],
    ['Từ: Vietcombank <a@vcb.example>', 'vcb.example'],
    ['"hotro@vietcombank.com.vn" <a@vcb.example>', 'vcb.example'],
    ['From: a@vcb.example', 'vcb.example'],
    ['mailto:a@vcb.example?subject=Xin%20chao', 'vcb.example'],
    ['Từ: Vietcombank <a@vcb.example>\nTới: lan@gmail.com\nTiêu đề: Khoá tài khoản', 'vcb.example'],
    ['Subject: Hi\r\nFrom: a@vcb.example\r\nTo: b@c.example\r\n\r\nHello', 'vcb.example'],
    ['Vietcombank <a@vcb.example>\nđến tôi\n\nKính gửi quý khách', 'vcb.example'],
    ['Ngân hàng <a@viêtcombank.vn>', 'viêtcombank.vn'],
  ])('takes only the domain of %s', (text, domain) => {
    expect(readSender(text)).toEqual({ domain, isFreeMailbox: false });
  });

  it.each(['vietcombank.hotro@gmail.com', 'a@yahoo.com.vn', 'a@outlook.com', 'Bank <a@proton.me>'])(
    'knows the free mailbox in %s',
    (text) => expect(readSender(text)?.isFreeMailbox).toBe(true),
  );

  it.each(['a@gmail.com.evil.top', 'a@my-gmail.com', 'a@outlook.evil.top'])('is not taken in by %s', (text) =>
    expect(readSender(text)?.isFreeMailbox).toBe(false),
  );

  it.each([
    '',
    'hello',
    '@name',
    'a@b',
    'viết cho a@example.com nhé',
    'a@example.com b@example.com',
    'Từ: 8h sáng\nLiên hệ a@example.com',
  ])('leaves out %j', (text) => expect(readSender(text)).toBeNull());

  it('answers at once for long text', () => {
    const start = performance.now();
    readSender('a.'.repeat(100_000) + '@' + 'b-'.repeat(100_000));
    readSender('from \n'.repeat(50_000));
    readSender('<'.repeat(100_000));
    expect(performance.now() - start).toBeLessThan(500);
  });
});
