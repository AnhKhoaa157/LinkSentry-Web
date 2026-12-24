import { describe, expect, it } from 'vitest';

import { readQrAction } from '@/features/scanner/qr/qrAction';

describe('readQrAction', () => {
  it.each([
    ['tg://login?token=AQIDBAUGBwgJ', { kind: 'login' }],
    ['2@AbCdEfGhIjKlMnOpQrStUvWxYz012345,AbCd=,EfGh=', { kind: 'login' }],
    ['tel:19001234', { kind: 'call', number: '19001234' }],
    ['SMSTO:8785:NAP 123', { kind: 'sms', number: '8785', text: 'NAP 123' }],
    ['sms:+84912345678?body=Xin%20ch%C3%A0o', { kind: 'sms', number: '+84912345678', text: 'Xin chào' }],
    ['sms:8785', { kind: 'sms', number: '8785', text: '' }],
    ['WIFI:T:WPA;S:Qu\\;an ca phe;P:12345678;;', { kind: 'wifi', name: 'Qu;an ca phe' }],
    ['WIFI:S:quancafe.vn;T:WPA;P:12345678;;', { kind: 'wifi', name: 'quancafe.vn' }],
    ['otpauth://totp/Shop:a@shop.example?secret=ABC', { kind: 'secret' }],
    ['BEGIN:VCARD\nFN:An\nEND:VCARD', { kind: 'contact' }],
    ['mailto:a@shop.example', { kind: 'mail' }],
    ['geo:21.03,105.85', { kind: 'map' }],
    ['tg://resolve?domain=nhom', { kind: 'app' }],
    ['Bàn số 12', { kind: 'text', text: 'Bàn số 12' }],
    ['', { kind: 'text', text: '' }],
  ])('reads %s', (code, action) => {
    expect(readQrAction(code)).toEqual(action);
  });
});
