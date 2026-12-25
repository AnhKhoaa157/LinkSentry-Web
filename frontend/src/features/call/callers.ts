import type { Locale } from '@/lib/i18n/locale';

interface CallerCopy {
  /** Who the caller claims to be, to tap. */
  readonly name: string;
  /** What the real one does not do, or does instead. */
  readonly real: string;
  /** How to find out alone, after hanging up. */
  readonly check: string;
}

interface Caller {
  readonly id: string;
  /** The page that tells the whole story. */
  readonly more: string;
  /** Whose hotline to offer, by the ids of `hotlines.ts`; the banks have a list of their own. */
  readonly hotlines: 'banks' | readonly string[];
  readonly copy: Readonly<Record<Locale, CallerCopy>>;
}

/**
 * Who callers claim to be, the most costly first. `real` holds only what police, power companies, carriers
 * and banks themselves have told the press; schools and hospitals have no such rule, so there it is advice.
 * The warning about false doctors is the ministry's own.
 */
export const CALLERS: readonly Caller[] = [
  {
    id: 'police',
    more: '/scams#police',
    hotlines: [],
    copy: {
      vi: {
        name: 'Công an, tòa án, viện kiểm sát',
        real: 'Công an không làm việc qua điện thoại, Zalo hay gọi video. Họ gửi giấy mời, và không yêu cầu chuyển tiền để điều tra.',
        check:
          'Tự đến công an phường, xã nơi bạn ở để hỏi. Nếu họ đang dọa bạn ngay lúc này, hãy gọi 113 hoặc gọi người nhà.',
      },
      en: {
        name: 'Police, a court or a prosecutor',
        real: 'Vietnamese police do not work over the phone, Zalo or video calls. They send a written invitation, and never ask for money to investigate.',
        check:
          'Go and ask at the police station of your ward or commune. If they are threatening you right now, call 113 or someone in your family.',
      },
    },
  },
  {
    id: 'bank',
    more: '/scams#bank',
    hotlines: 'banks',
    copy: {
      vi: {
        name: 'Ngân hàng, ví điện tử',
        real: 'Ngân hàng không hỏi mật khẩu hay mã OTP, và không bảo bạn chuyển tiền sang “tài khoản tạm giữ”.',
        check:
          'Mở ứng dụng ngân hàng để xem có thông báo không, hoặc tự gọi tổng đài. Đừng bấm gọi lại số vừa gọi.',
      },
      en: {
        name: 'A bank or an e-wallet',
        real: 'Banks do not ask for your password or an OTP, or tell you to move money to a “holding account”.',
        check:
          'Open your banking app and look for a notice, or call the hotline yourself. Do not call back the number that just rang.',
      },
    },
  },
  {
    id: 'relative',
    more: '/scams#relative',
    hotlines: [],
    copy: {
      vi: {
        name: 'Người nhà, bạn bè, sếp',
        real: 'Giọng nói và khuôn mặt trong cuộc gọi có thể làm giả bằng máy. Nghe giống chưa đủ để tin.',
        check:
          'Cúp máy rồi gọi số cũ bạn đã lưu. Không gọi được thì hỏi một người khác trong nhà, hoặc hỏi lại một chuyện chỉ hai người biết.',
      },
      en: {
        name: 'Family, a friend or your boss',
        real: 'A computer can copy the voice and the face in a call. Sounding right is not enough.',
        check:
          'Hang up and call the old number you saved. If nobody answers, ask someone else in the family, or ask about something only the two of you know.',
      },
    },
  },
  {
    id: 'emergency',
    more: '/scams#hospital',
    hotlines: [],
    copy: {
      vi: {
        name: 'Trường học, bệnh viện báo có người cấp cứu',
        real: 'Họ muốn bạn hoảng và chuyển tiền trước khi kịp hỏi. Tiền viện phí đóng ở quầy, có biên lai.',
        check:
          'Gọi cho người thân đó, rồi gọi giáo viên hoặc cơ quan bằng số bạn đã có. Có thể nhờ người ở gần chạy tới bệnh viện.',
      },
      en: {
        name: 'A school or hospital with an emergency',
        real: 'They want you to panic and pay before you can ask. Hospital fees are paid at the desk, with a receipt.',
        check:
          'Call that person, then the teacher or the workplace on a number you already have. Someone nearby can go to the hospital.',
      },
    },
  },
  {
    id: 'doctor',
    more: '/scams#medicine',
    hotlines: [],
    copy: {
      vi: {
        name: 'Bác sĩ, lương y bán thuốc',
        real: 'Bộ Y tế đã cảnh báo có người mạo danh bác sĩ để bán thuốc. Không ai khám được bệnh qua một cuộc gọi lạ rồi hứa khỏi hẳn.',
        check:
          'Hỏi bác sĩ vẫn khám cho bạn, hoặc gọi bệnh viện bằng số trên sổ khám. Đừng tự bỏ thuốc đang uống vì một cuộc gọi.',
      },
      en: {
        name: 'A doctor or healer selling medicine',
        real: 'The Ministry of Health has warned of people who pose as doctors to sell medicine. Nobody can examine you in a call out of the blue and promise a full cure.',
        check:
          'Ask the doctor who already treats you, or call the hospital on the number in your records. Do not stop your own medicine because of a call.',
      },
    },
  },
  {
    id: 'carrier',
    more: '/scams#sim',
    hotlines: ['viettel', 'mobifone', 'vnpt'],
    copy: {
      vi: {
        name: 'Nhà mạng dọa khóa SIM',
        real: 'Nhà mạng không hỏi mã OTP. Đừng bấm dãy số bắt đầu bằng *21* hay nhắn “DS…” gửi 901: chúng chuyển cuộc gọi hoặc số của bạn, cả mã OTP, sang máy của họ.',
        check:
          'Xem trong ứng dụng của nhà mạng, ra cửa hàng hoặc tự gọi tổng đài. Đã lỡ bấm *21* thì bấm ##21# rồi nút gọi để tắt. Đã nhắn 901 thì gọi nhà mạng khóa SIM ngay.',
      },
      en: {
        name: 'A phone company about your SIM',
        real: 'Carriers do not ask for an OTP. Never dial a code that starts with *21* or text “DS…” to 901: they move your calls or your number, and so your OTPs, to their phone.',
        check:
          'Look in the app of your carrier, visit a shop or call the hotline yourself. If you dialled *21* already, dial ##21# and press call to turn it off. If you texted 901, ask your carrier to lock the SIM now.',
      },
    },
  },
  {
    id: 'utility',
    more: '/scams#utility',
    hotlines: ['evn'],
    copy: {
      vi: {
        name: 'Điện lực, cấp nước dọa cắt',
        real: 'Điện lực không thu tiền vào tài khoản cá nhân và không gọi từ số di động riêng để đòi tiền.',
        check: 'Xem ứng dụng hoặc hóa đơn gần nhất, rồi gọi số in trên đó.',
      },
      en: {
        name: 'Power or water about to be cut',
        real: 'Power companies do not take payment into a personal account, or call from a private mobile number for money.',
        check: 'Look at the app or your last bill, then call the number printed there.',
      },
    },
  },
  {
    id: 'delivery',
    more: '/scams#delivery',
    hotlines: ['ghtk', 'ghn', 'jtexpress', 'vnpost'],
    copy: {
      vi: {
        name: 'Người giao hàng',
        real: 'Đơn thật có trong ứng dụng nơi bạn mua. Không nhớ mình đặt gì thì không cần trả tiền. Chuyển nhầm tiền không làm ai thành “hội viên” bị trừ tiền hằng tháng.',
        check:
          'Mở ứng dụng mua hàng xem đơn, hoặc hỏi người nhà. Chỉ trả khi đã cầm hàng, và đừng bấm link “hủy đơn” hay “hoàn tiền” họ gửi.',
      },
      en: {
        name: 'A delivery driver',
        real: 'A real order shows in the app where you bought it. If you do not remember ordering, you owe nothing. A mistaken transfer never makes you a “member” who pays every month.',
        check:
          'Look up the order in the shopping app, or ask your family. Pay only with the parcel in your hands, and do not tap a “cancel” or “refund” link they send.',
      },
    },
  },
  {
    id: 'official',
    more: '/scams#benefit',
    hotlines: ['vneid', 'bhxh', 'dichvucong'],
    copy: {
      vi: {
        name: 'Cán bộ phường, bảo hiểm, thuế, VNeID',
        real: 'Không cần cài ứng dụng qua link người gọi gửi. Ứng dụng thật nằm trong App Store hoặc Google Play.',
        check: 'Ra phường, xã hỏi trực tiếp, hoặc tự gọi tổng đài. Đừng chia sẻ màn hình để họ “làm giúp”.',
      },
      en: {
        name: 'The ward office, insurance, tax or VNeID',
        real: 'You never need an app from a link the caller sends. The real one is in the App Store or Google Play.',
        check:
          'Ask at the ward office, or call the hotline yourself. Do not share your screen so that they can “help”.',
      },
    },
  },
  {
    id: 'debt',
    more: '/scams#debt',
    hotlines: [],
    copy: {
      vi: {
        name: 'Người đòi nợ, bên thu hồi nợ',
        real: 'Bạn không ký vay thì không phải trả, kể cả khi người vay để số của bạn làm liên hệ.',
        check:
          'Hỏi họ tên công ty và số hợp đồng, rồi cúp máy. Nếu có khoản vay thật, tự gọi nơi bạn đã vay. Bị dọa thì lưu lại và báo công an.',
      },
      en: {
        name: 'A debt collector',
        real: 'You do not have to pay a loan you did not sign for, even if the borrower gave your number as a contact.',
        check:
          'Ask for the company and the contract number, then hang up. If you do have a loan, call the lender yourself. Keep any threat and tell the police.',
      },
    },
  },
  {
    id: 'offer',
    more: '/scams#prize',
    hotlines: [],
    copy: {
      vi: {
        name: 'Báo trúng thưởng, hoàn tiền, việc nhẹ, đầu tư',
        real: 'Nhận tiền thì không phải đóng tiền trước, không cần OTP và không cần quét mã.',
        check: 'Cứ cúp máy. Nếu bạn đang chờ hoàn tiền thật, hãy tự mở ứng dụng nơi bạn đã mua để xem.',
      },
      en: {
        name: 'A prize, a refund, easy work or an investment',
        real: 'To receive money you never pay first, give an OTP or scan a code.',
        check: 'Just hang up. If you are waiting for a real refund, look in the app where you bought it.',
      },
    },
  },
];
