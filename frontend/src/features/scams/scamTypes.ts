import type { Locale } from '@/lib/i18n/locale';

interface ScamCopy {
  readonly title: string;
  /** How it usually goes. */
  readonly story: string;
  /** What gives it away. */
  readonly signs: readonly string[];
  readonly advice: string;
}

interface ScamType {
  readonly id: string;
  /** A made-up message in Vietnamese, as people here receive it. Its domain belongs to no real company. */
  readonly sample: string;
  readonly copy: Readonly<Record<Locale, ScamCopy>>;
}

/** The scams that Vietnamese police and banks warn about most, told in general terms. */
export const SCAM_TYPES: readonly ScamType[] = [
  {
    id: 'police',
    sample:
      'Tôi là cán bộ công an phường. Tài khoản của anh liên quan đến vụ án rửa tiền. Anh cài đặt ứng dụng theo link https://vneid.cap-nhat-dinh-danh.top/tai và không được nói với ai.',
    copy: {
      vi: {
        title: 'Giả công an, cán bộ',
        story:
          'Người gọi nói bạn dính vào một vụ án, hoặc cần cập nhật VNeID, rồi bảo cài ứng dụng hay chuyển tiền để “kiểm tra”.',
        signs: [
          'Dọa bắt, dọa khóa tài khoản và bắt giữ bí mật.',
          'Làm việc qua Zalo, gọi video, gửi ảnh lệnh bắt.',
          'Bắt cài ứng dụng ngoài App Store, Google Play.',
        ],
        advice: 'Cúp máy, rồi tự đến hoặc gọi công an nơi bạn ở. Công an không làm việc qua mạng.',
      },
      en: {
        title: 'Fake police or officials',
        story:
          'The caller says you are part of a criminal case, or must update your ID app, then has you install an app or move money to be “checked”.',
        signs: [
          'Threats of arrest or a locked account, and orders to keep it secret.',
          'Work done over Zalo or video calls, with pictures of a warrant.',
          'An app from outside the App Store or Google Play.',
        ],
        advice: 'Hang up, then visit or call your local police yourself. They do not work through chat apps.',
      },
    },
  },
  {
    id: 'bank',
    sample:
      'Vietcombank: Tài khoản của quý khách bị đăng nhập trên thiết bị lạ. Nếu không phải quý khách, vui lòng truy cập https://vietcombank.huy-dang-nhap.top/otp và nhập mã OTP để hủy.',
    copy: {
      vi: {
        title: 'Giả ngân hàng',
        story:
          'Tin nhắn báo tài khoản gặp chuyện, kèm một link giống ngân hàng. Trang giả lấy mật khẩu và mã OTP để rút tiền.',
        signs: [
          'Tin có link bảo đăng nhập hoặc nhập OTP.',
          'Tên ngân hàng nằm ở đầu link, còn tên miền thật ở cuối lại khác.',
          'Có thể nằm chung mục với tin thật của ngân hàng.',
        ],
        advice: 'Đừng bấm link. Tự mở ứng dụng ngân hàng, hoặc gọi số in trên mặt sau thẻ.',
      },
      en: {
        title: 'Fake bank',
        story:
          'A message says something is wrong with your account, with a link that looks like the bank. The fake page takes your password and OTP to withdraw money.',
        signs: [
          'A link to sign in or enter an OTP.',
          'The bank’s name starts the link, but the real domain at the end is another one.',
          'It can appear among the bank’s genuine messages.',
        ],
        advice:
          'Do not tap the link. Open the banking app yourself, or call the number on the back of your card.',
      },
    },
  },
  {
    id: 'delivery',
    sample:
      'Shipper giao hàng không gặp anh nên em gửi đồ ở nhà bên. Anh chuyển khoản 38k vào số tài khoản này giúp em nhé.',
    copy: {
      vi: {
        title: 'Giả người giao hàng',
        story:
          'Người gọi nói đã gửi hàng ở đâu đó và xin chuyển vài chục nghìn. Sau đó họ nói bạn chuyển nhầm và gửi link để “hủy đăng ký”.',
        signs: [
          'Đòi chuyển tiền khi bạn chưa cầm hàng.',
          'Gửi link hủy gói hội viên hoặc nói sẽ trừ tiền hằng tháng.',
          'Gọi lúc bạn đang bận hoặc không ở nhà.',
        ],
        advice: 'Mở ứng dụng mua hàng xem có đơn thật không. Chỉ trả tiền khi đã nhận hàng.',
      },
      en: {
        title: 'Fake delivery',
        story:
          'The caller says a parcel was left nearby and asks for a small transfer. Then they say you paid the wrong account and send a link to “cancel”.',
        signs: [
          'Payment before you hold the parcel.',
          'A link to cancel a membership, or talk of monthly charges.',
          'A call while you are busy or not at home.',
        ],
        advice: 'Check the shopping app for a real order. Pay only once you have the parcel.',
      },
    },
  },
  {
    id: 'job',
    sample:
      'Shopee tuyển cộng tác viên làm việc tại nhà, việc nhẹ lương cao 500k/ngày. Kết bạn Zalo với quản lý để nhận nhiệm vụ đầu tiên.',
    copy: {
      vi: {
        title: 'Việc nhẹ lương cao',
        story:
          'Vài nhiệm vụ đầu được trả tiền thật. Sau đó bạn phải nạp tiền để làm nhiệm vụ lớn hơn, và không rút lại được.',
        signs: [
          'Lương cao cho việc bấm thích, đặt đơn ảo.',
          'Phải nạp tiền hoặc đặt cọc mới được làm.',
          'Mọi việc diễn ra trong nhóm Zalo, Telegram.',
        ],
        advice: 'Việc làm thật không bắt bạn nạp tiền. Đã lỡ nạp thì dừng lại, đừng nạp thêm để gỡ.',
      },
      en: {
        title: 'Easy job, high pay',
        story:
          'The first few tasks really pay. Then you must top up for bigger tasks, and cannot withdraw the money.',
        signs: [
          'High pay for likes or fake orders.',
          'A top-up or deposit before you can work.',
          'Everything happens in a Zalo or Telegram group.',
        ],
        advice:
          'A real job never asks you to pay in. If you already did, stop: do not add more to win it back.',
      },
    },
  },
  {
    id: 'relative',
    sample:
      'Mẹ ơi con đây, điện thoại con hỏng nên nhắn bằng số này. Mẹ chuyển gấp cho con 5 triệu đóng tiền viện phí, đừng nói với bố nhé.',
    copy: {
      vi: {
        title: 'Giả người thân mượn tiền',
        story:
          'Kẻ gian dùng số lạ hoặc tài khoản mạng xã hội bị chiếm để xin tiền gấp. Giọng nói và khuôn mặt trong cuộc gọi cũng có thể làm giả.',
        signs: [
          'Đổi số, hỏng điện thoại, gặp chuyện gấp.',
          'Tên tài khoản nhận tiền không phải người đó.',
          'Cuộc gọi video ngắn, mờ hoặc bị ngắt.',
        ],
        advice: 'Gọi lại số cũ của người đó. Hỏi một chuyện chỉ hai người biết.',
      },
      en: {
        title: 'Fake relative asking for money',
        story:
          'Someone uses an unknown number or a stolen account to ask for money at once. The voice and face in a call can be faked too.',
        signs: [
          'A new number, a broken phone, an emergency.',
          'The receiving account is not in that person’s name.',
          'A video call that is short, blurred or cut off.',
        ],
        advice: 'Call the person on their old number. Ask something only the two of you know.',
      },
    },
  },
  {
    id: 'prize',
    sample:
      'Chúc mừng bạn đã trúng thưởng xe máy SH! Truy cập https://tri-an.nhan-qua-cuoi-nam.vip/sh và đóng phí hồ sơ để nhận giải trong hôm nay.',
    copy: {
      vi: {
        title: 'Trúng thưởng, nhận quà',
        story:
          'Bạn được báo trúng giải mà không hề tham gia, rồi phải đóng phí hoặc khai số thẻ mới được nhận.',
        signs: [
          'Trúng giải của chương trình bạn không tham gia.',
          'Phải đóng phí, thuế hoặc tiền vận chuyển trước.',
          'Chỉ còn vài suất hoặc vài giờ.',
        ],
        advice: 'Quà thật không bắt đóng tiền trước. Hỏi lại qua trang chính thức của hãng.',
      },
      en: {
        title: 'Prizes and gifts',
        story: 'You won something you never entered, but must pay a fee or give card details to receive it.',
        signs: [
          'A prize from something you never joined.',
          'A fee, tax or shipping cost to pay first.',
          'Only a few places or hours left.',
        ],
        advice: 'A real gift needs no payment first. Ask through the company’s official website.',
      },
    },
  },
  {
    id: 'invest',
    sample:
      'Tham gia nhóm Zalo để được chuyên gia đọc lệnh, cam kết lãi 30% mỗi tháng. Chỉ cần nạp 2 triệu là bắt đầu có lợi nhuận.',
    copy: {
      vi: {
        title: 'Đầu tư lãi cao',
        story:
          'Một người quen trên mạng hoặc “chuyên gia” rủ vào sàn tiền ảo, chứng khoán. Con số trên sàn tăng đẹp, nhưng muốn rút thì phải đóng thêm phí.',
        signs: [
          'Cam kết lãi chắc chắn.',
          'Trong nhóm ai cũng khoe thắng.',
          'Muốn rút tiền phải đóng thuế hoặc phí trước.',
        ],
        advice: 'Không ai cam kết được lãi. Thử rút toàn bộ tiền trước khi nạp thêm bất cứ khoản nào.',
      },
      en: {
        title: 'High-return investment',
        story:
          'An online friend or “expert” brings you to a crypto or stock platform. The numbers grow, but withdrawing needs one more fee.',
        signs: [
          'A guaranteed profit.',
          'Everyone in the group shows off winnings.',
          'A tax or fee to pay before you can withdraw.',
        ],
        advice: 'Nobody can guarantee a profit. Try to withdraw everything before you add any money.',
      },
    },
  },
  {
    id: 'loan',
    sample:
      'Vay nhanh 50 triệu không thế chấp, giải ngân trong 5 phút. Anh chuyển phí hồ sơ 1 triệu trước để bên em duyệt nhé.',
    copy: {
      vi: {
        title: 'Vay tiền nhanh',
        story:
          'Khoản vay được duyệt ngay, nhưng phải đóng phí hồ sơ, bảo hiểm hoặc tiền “sửa sai số tài khoản”. Đóng xong lại có phí khác.',
        signs: [
          'Đóng tiền trước khi nhận khoản vay.',
          'Không cần xét gì, chỉ cần ảnh căn cước.',
          'Báo bạn nhập sai số tài khoản nên bị khóa tiền.',
        ],
        advice: 'Nơi cho vay thật không thu phí trước khi giải ngân. Đừng gửi ảnh căn cước cho người lạ.',
      },
      en: {
        title: 'Quick loans',
        story:
          'The loan is approved at once, but you must pay for paperwork, insurance or to “correct” an account number. After one fee comes the next.',
        signs: [
          'Payment before you receive the loan.',
          'No checks at all, just a picture of your ID card.',
          'They say you typed a wrong account number, so the money is locked.',
        ],
        advice: 'A real lender takes no fee before paying out. Never send your ID card to a stranger.',
      },
    },
  },
];
