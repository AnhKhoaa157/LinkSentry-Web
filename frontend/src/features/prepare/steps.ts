import type { HelpPath } from '@/features/help/helpPart';
import type { Locale } from '@/lib/i18n/locale';

interface StepCopy {
  /** What to do, as a line to tick. */
  readonly text: string;
  /** Why, and the words to look for. The names of menus differ from phone to phone. */
  readonly how: string;
}

interface Step {
  readonly id: string;
  /** The page that helps with it, when there is one. */
  readonly more?: HelpPath | '/official' | '/tips' | `/scams#${string}`;
  readonly copy: Readonly<Record<Locale, StepCopy>>;
}

interface StepGroup {
  readonly id: 'phone' | 'bank' | 'accounts' | 'family';
  readonly steps: readonly Step[];
}

/** What makes the usual scams fail or cost less, all of it possible on a phone in a few minutes. */
export const STEP_GROUPS: readonly StepGroup[] = [
  {
    id: 'bank',
    steps: [
      {
        id: 'limit',
        copy: {
          vi: {
            text: 'Hạ hạn mức chuyển tiền mỗi ngày xuống mức bạn hay dùng.',
            how: 'Nếu lỡ bị lừa, số tiền mất sẽ ít hơn. Tìm chữ “Hạn mức” trong ứng dụng ngân hàng. Khi cần chuyển nhiều thì nâng lên rồi hạ lại.',
          },
          en: {
            text: 'Lower the daily transfer limit to what you usually need.',
            how: 'If a scam does work, it takes less. Look for “limit” in your banking app. Raise it when you need to, then lower it again.',
          },
        },
      },
      {
        id: 'alerts',
        copy: {
          vi: {
            text: 'Bật thông báo biến động số dư.',
            how: 'Bạn biết ngay khi tiền đi khỏi tài khoản để gọi khóa kịp. Tiền đã về hay chưa cũng xem ở đây, đừng tin ảnh biên lai.',
          },
          en: {
            text: 'Turn on alerts for every change of your balance.',
            how: 'You learn at once when money leaves, in time to have the account locked. It also tells whether money really came in, which a picture of a receipt does not.',
          },
        },
      },
      {
        id: 'hotline',
        more: '/official',
        copy: {
          vi: {
            text: 'Lưu số tổng đài của ngân hàng vào danh bạ.',
            how: 'Lấy số in sau thẻ hoặc trong ứng dụng. Lúc hoảng dễ bấm nhầm số giả tìm được trên mạng.',
          },
          en: {
            text: 'Save the hotline of your bank in your contacts.',
            how: 'Take the number on the back of the card or in the app. In a panic it is easy to call a fake number found online.',
          },
        },
      },
    ],
  },
  {
    id: 'phone',
    steps: [
      {
        id: 'accessibility',
        more: '/scams#malware',
        copy: {
          vi: {
            text: 'Máy Android: xem ứng dụng nào đang có quyền Trợ năng.',
            how: 'Ứng dụng có quyền này có thể đọc màn hình và bấm thay bạn. Tìm chữ “Trợ năng” hoặc “Hỗ trợ” trong Cài đặt, rồi tắt ứng dụng bạn không nhận ra.',
          },
          en: {
            text: 'On Android: see which apps have the Accessibility permission.',
            how: 'An app with it can read the screen and tap for you. Search the settings for “Accessibility” and turn off any app you do not recognise.',
          },
        },
      },
      {
        id: 'unknown-apps',
        copy: {
          vi: {
            text: 'Máy Android: tắt quyền cài ứng dụng không rõ nguồn gốc.',
            how: 'Tìm chữ “Cài ứng dụng không xác định” trong Cài đặt và tắt cho mọi ứng dụng, nhất là Zalo và trình duyệt. Tệp .apk ai đó gửi sẽ khó cài hơn.',
          },
          en: {
            text: 'On Android: stop apps from installing other apps.',
            how: 'Search the settings for “Install unknown apps” and turn it off for every app, above all chat apps and the browser. An .apk file that someone sends is then harder to install.',
          },
        },
      },
      {
        id: 'update',
        copy: {
          vi: {
            text: 'Cập nhật điện thoại và đặt khóa màn hình.',
            how: 'Bản cập nhật vá các lỗi kẻ gian hay dùng. Mã khóa màn hình nên khác mã PIN của ngân hàng.',
          },
          en: {
            text: 'Update the phone and set a screen lock.',
            how: 'Updates close holes that criminals use. The code of the screen lock should differ from the PIN of your bank.',
          },
        },
      },
    ],
  },
  {
    id: 'accounts',
    steps: [
      {
        id: 'zalo',
        more: '/help#account',
        copy: {
          vi: {
            text: 'Zalo: bật bảo mật hai lớp và xem thiết bị đăng nhập.',
            how: 'Cả hai nằm trong Cài đặt, phần tài khoản và bảo mật. Thấy máy lạ thì đăng xuất máy đó rồi đổi mật khẩu.',
          },
          en: {
            text: 'Zalo: turn on two-step security and look at the signed-in devices.',
            how: 'Both are in the settings, under account and security. If you see an unknown device, sign it out and then change the password.',
          },
        },
      },
      {
        id: 'email',
        copy: {
          vi: {
            text: 'Email và Facebook: bật xác thực hai bước, mỗi nơi một mật khẩu.',
            how: 'Ai vào được email thì đặt lại được mật khẩu của nhiều nơi khác. Vì vậy mật khẩu email không nên dùng ở đâu nữa.',
          },
          en: {
            text: 'Email and Facebook: turn on two-step verification, with a password of its own for each.',
            how: 'Whoever gets into your email can reset the passwords of many other accounts, so use its password nowhere else.',
          },
        },
      },
    ],
  },
  {
    id: 'family',
    steps: [
      {
        id: 'question',
        more: '/scams#relative',
        copy: {
          vi: {
            text: 'Hẹn với người nhà một câu hỏi riêng khi có ai nhắn mượn tiền.',
            how: 'Chọn điều chỉ người nhà biết và chưa từng đăng lên mạng. Giọng nói và khuôn mặt trong cuộc gọi có thể bị làm giả.',
          },
          en: {
            text: 'Agree with your family on a question to ask when someone wants to borrow money.',
            how: 'Pick something only the family knows and nobody ever posted. Voices and faces in a call can be faked.',
          },
        },
      },
      {
        id: 'sheet',
        more: '/tips',
        copy: {
          vi: {
            text: 'In một trang nhắc nhớ, đặt cạnh điện thoại của ông bà, cha mẹ.',
            how: 'Ghi sẵn số ngân hàng và số của bạn. Dặn rằng gọi hỏi lại lúc nào cũng được, không ai trách.',
          },
          en: {
            text: 'Print the one-page reminder and put it next to the phone of your parents or grandparents.',
            how: 'Write the number of the bank and yours on it. Tell them that they can always call to ask, and nobody will mind.',
          },
        },
      },
    ],
  },
];
