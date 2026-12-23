import type { Locale } from '@/lib/i18n/locale';

interface Tips {
  /** What to do, and why. */
  readonly rules: ReadonlyArray<readonly [rule: string, reason: string]>;
  readonly ifItHappened: string;
  readonly steps: readonly string[];
  readonly numbers: string;
  readonly police: string;
  readonly bank: string;
  readonly family: string;
}

/** Kept short enough that it fits on one A4 page in large print. */
export const TIPS: Readonly<Record<Locale, Tips>> = {
  vi: {
    rules: [
      ['Không đọc mã OTP, mật khẩu cho bất kỳ ai.', 'Ngân hàng và công an không hỏi.'],
      ['Không chuyển tiền theo lời người gọi.', 'Công an không điều tra qua điện thoại hay Zalo.'],
      ['Không bấm link trong tin nhắn lạ.', 'Hãy tự mở ứng dụng của ngân hàng.'],
      ['Không cài ứng dụng do người lạ gửi.', 'Kẻ gian có thể điều khiển cả điện thoại.'],
      ['Người thân nhắn mượn tiền? Gọi số cũ hỏi lại.', 'Giọng nói và khuôn mặt có thể làm giả.'],
      ['Bị giục, bị dọa thì cúp máy.', 'Rồi kể cho con cháu nghe trước khi làm gì.'],
    ],
    ifItHappened: 'Nếu lỡ làm theo',
    steps: [
      'Gọi ngân hàng ngay, nhờ khóa thẻ và tài khoản.',
      'Đừng chuyển thêm tiền. Đừng xóa tin nhắn.',
      'Báo công an gần nhất. Ai cũng có thể bị lừa.',
    ],
    numbers: 'Số cần gọi',
    police: 'Công an: 113. Báo cuộc gọi lừa đảo: 156.',
    bank: 'Ngân hàng (số in sau thẻ):',
    family: 'Người nhà:',
  },
  en: {
    rules: [
      ['Never tell anyone an OTP or a password.', 'Banks and the police do not ask.'],
      ['Never send money because a caller says so.', 'The police do not investigate by phone or Zalo.'],
      ['Do not tap links in strange messages.', 'Open the app of your bank yourself.'],
      ['Do not install an app that a stranger sent.', 'It can control the whole phone.'],
      ['Family asks for a loan? Call their old number.', 'Voices and faces can be faked.'],
      ['Rushed or threatened? Hang up.', 'Tell your family before you do anything.'],
    ],
    ifItHappened: 'If it already happened',
    steps: [
      'Call your bank now and have the card and account locked.',
      'Send no more money. Delete no messages.',
      'Go to the nearest police. It can happen to anyone.',
    ],
    numbers: 'Who to call',
    police: 'Police: 113. Report a scam call: 156. (Vietnam)',
    bank: 'Bank (number on the back of the card):',
    family: 'Family:',
  },
};
