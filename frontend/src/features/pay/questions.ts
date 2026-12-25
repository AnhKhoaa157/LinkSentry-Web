import type { Locale } from '@/lib/i18n/locale';

interface QuestionCopy {
  /** Something that may be true for the visitor, to tick. */
  readonly text: string;
  /** What to do when it is true. */
  readonly advice: string;
}

interface Question {
  readonly id: string;
  /** The page that says more, when there is one. */
  readonly more?: string;
  readonly copy: Readonly<Record<Locale, QuestionCopy>>;
}

/** What people who lost money to a scam usually tell afterwards, the most telling first. */
export const PAY_QUESTIONS: readonly Question[] = [
  {
    id: 'secret',
    more: '/scams#police',
    copy: {
      vi: {
        text: 'Họ dặn đừng nói với ai, kể cả người nhà hay ngân hàng.',
        advice: 'Hãy Hãy kể ngay cho người mình tin tưởng. Việc đàng hoàng không cần giấu người nhà.',
      },
      en: {
        text: 'They told me not to tell anyone, not even my family or my bank.',
        advice:
          'Tell someone you trust right now. Honest business does not need to be hidden from your family.',
      },
    },
  },
  {
    id: 'control',
    more: '/help#installed',
    copy: {
      vi: {
        text: 'Họ bảo cài ứng dụng, chia sẻ màn hình hoặc đọc mã OTP.',
        advice:
          'Dừng lại và cúp máy. Đừng mở ứng dụng ngân hàng khi người khác còn xem được màn hình của bạn.',
      },
      en: {
        text: 'They asked me to install an app, share my screen or read out an OTP code.',
        advice: 'Stop and hang up. Do not open your banking app while someone else can see your screen.',
      },
    },
  },
  {
    id: 'office',
    more: '/official',
    copy: {
      vi: {
        text: 'Họ xưng là công an, toà án, thuế, điện lực hoặc ngân hàng.',
        advice: 'Cúp máy, rồi tự tìm số của nơi đó và gọi lại. Công an không bắt chuyển tiền để “kiểm tra”.',
      },
      en: {
        text: 'They say they are the police, a court, the tax office, the power company or a bank.',
        advice:
          'Hang up, look up the number of that office yourself and call it. The police never have you move money to be “checked”.',
      },
    },
  },
  {
    id: 'feeFirst',
    more: '/scams#recovery',
    copy: {
      vi: {
        text: 'Phải trả trước thì mới được nhận tiền, nhận quà, vay, đi làm hoặc rút tiền của chính mình.',
        advice:
          'Đừng trả. Trả xong thường sẽ có thêm một khoản phí khác, và khoản được hứa không bao giờ tới.',
      },
      en: {
        text: 'I must pay first to receive money, a gift, a loan or a job, or to withdraw my own money.',
        advice: 'Do not pay. Another fee usually follows, and what was promised never arrives.',
      },
    },
  },
  {
    id: 'friend',
    more: '/scams#relative',
    copy: {
      vi: {
        text: 'Người quen nhờ chuyển, nhưng chỉ nhắn tin, dùng số lạ hoặc tài khoản đứng tên người khác.',
        advice:
          'Gọi vào số cũ của họ và hỏi một chuyện chỉ hai người biết. Tài khoản mạng xã hội có thể bị chiếm, giọng nói và khuôn mặt có thể bị giả.',
      },
      en: {
        text: 'A friend or relative asks, but only by message, from a new number or for an account in another name.',
        advice:
          'Call their old number and ask something only the two of you know. Accounts can be stolen, and voices and faces can be faked.',
      },
    },
  },
  {
    id: 'name',
    copy: {
      vi: {
        text: 'Tên chủ tài khoản không phải tên người hay công ty mà tôi định trả.',
        advice:
          'Chưa chuyển vội. Hỏi lại họ vì sao, qua số điện thoại bạn có từ trước hoặc trên trang chính thức.',
      },
      en: {
        text: 'The account is not in the name of the person or company I mean to pay.',
        advice: 'Wait. Ask them why, on a number you already had or one from their official site.',
      },
    },
  },
  {
    id: 'stranger',
    more: '/scams#buyer',
    copy: {
      vi: {
        text: 'Tôi chưa từng gặp họ, chỉ biết qua mạng hoặc điện thoại.',
        advice:
          'Mua hàng thì chọn nhận hàng rồi mới trả, hoặc trả ngay trong ứng dụng của sàn. Thuê nhà thì xem nhà trước khi đặt cọc.',
      },
      en: {
        text: 'I have never met them. I only know them online or by phone.',
        advice:
          'When you buy, pay on delivery or inside the app of the marketplace. When you rent, see the place before you leave a deposit.',
      },
    },
  },
  {
    id: 'hurry',
    copy: {
      vi: {
        text: 'Họ giục chuyển ngay, hoặc nói chậm là mất.',
        advice: 'Nghỉ mười phút rồi hãy quyết định. Người bán hay cơ quan thật vẫn đợi được mười phút.',
      },
      en: {
        text: 'They push me to pay now, or say I will miss out.',
        advice: 'Take ten minutes before you decide. A real seller or office can wait ten minutes.',
      },
    },
  },
];
