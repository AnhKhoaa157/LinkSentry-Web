import type { Locale } from '@/lib/i18n/locale';

interface ScamCopy {
  readonly title: string;
  /** How it usually goes. */
  readonly story: string;
  /** What gives it away. */
  readonly signs: readonly string[];
  readonly advice: string;
}

/** Someone posing as an office or a person you know; easy money; buying and selling; chats and accounts. */
export const SCAM_GROUPS = ['posing', 'money', 'trade', 'online'] as const;

interface ScamType {
  readonly id: string;
  readonly group: (typeof SCAM_GROUPS)[number];
  /** A made-up message in Vietnamese, as people here receive it. Its domain belongs to no real company. */
  readonly sample: string;
  readonly copy: Readonly<Record<Locale, ScamCopy>>;
}

/** The scams that Vietnamese police and banks warn about most, told in general terms. */
export const SCAM_TYPES: readonly ScamType[] = [
  {
    id: 'police',
    group: 'posing',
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
    group: 'posing',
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
    group: 'posing',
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
    id: 'refund',
    group: 'posing',
    sample:
      'Em bên chăm sóc khách hàng của sàn. Đơn của chị bị lỗi nên được hoàn tiền gấp đôi. Chị kết bạn Zalo em rồi đọc mã OTP để em kích hoạt lệnh hoàn tiền.',
    copy: {
      vi: {
        title: 'Giả nhân viên sàn báo hoàn tiền',
        story:
          'Người gọi biết đúng món bạn vừa mua, xưng là nhân viên sàn hoặc cửa hàng, báo đơn lỗi được hoàn tiền rồi kéo bạn sang Zalo hoặc một link khác.',
        signs: [
          'Hoàn nhiều hơn số bạn đã trả.',
          'Phải đọc OTP, đăng nhập theo link hoặc đóng phí mới được hoàn.',
          'Biết tên, địa chỉ, món hàng của bạn. Những thứ này có thể đã bị lộ.',
        ],
        advice:
          'Tự mở ứng dụng của sàn, xem đơn và nhắn hỗ trợ ở đó. Tiền hoàn tự về, không cần OTP hay phí.',
      },
      en: {
        title: 'Fake shop staff offering a refund',
        story:
          'The caller knows what you just bought, claims to work for the marketplace or shop, says a faulty order will be refunded, and moves you to Zalo or another link.',
        signs: [
          'The refund is more than you paid.',
          'You must read out an OTP, sign in on a link or pay a fee to get it.',
          'They know your name, address and order. These may have leaked.',
        ],
        advice:
          'Open the marketplace app yourself, look at the order and ask support there. A refund arrives by itself, with no OTP or fee.',
      },
    },
  },
  {
    id: 'job',
    group: 'money',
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
          'Rủ sang Campuchia làm, không cần bằng cấp, lo hết giấy tờ. Nhiều người đi rồi bị giữ lại.',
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
          'Work in Cambodia with no degree needed and all papers arranged. Many who went were held there.',
        ],
        advice:
          'A real job never asks you to pay in. If you already did, stop: do not add more to win it back.',
      },
    },
  },
  {
    id: 'relative',
    group: 'posing',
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
    group: 'money',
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
    group: 'money',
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
    group: 'money',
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
  {
    id: 'debt',
    group: 'money',
    sample:
      'Em trai anh vay bên tôi 5 triệu, để số anh làm người tham chiếu. Chiều nay không trả thì tôi đăng ảnh cả nhà lên mạng.',
    copy: {
      vi: {
        title: 'Đòi khoản nợ bạn không vay',
        story:
          'Họ gọi liên tục vì một người quen vay tiền qua ứng dụng, hoặc cố ý chuyển nhầm tiền cho bạn rồi bắt trả cả gốc lẫn lãi. Họ dọa ghép ảnh, đăng lên mạng, gọi tới chỗ làm.',
        signs: [
          'Bắt bạn trả thay người khác vì có số của bạn trong danh bạ.',
          'Tài khoản tự nhiên có tiền, nội dung ghi là cho vay.',
          'Dọa đăng ảnh, gọi cho người thân và cơ quan.',
        ],
        advice:
          'Bạn không vay thì không phải trả. Lưu tin nhắn, số điện thoại rồi chặn và báo công an. Có tiền lạ chuyển vào thì đừng tiêu, đừng tự chuyển lại, hãy gọi ngân hàng để họ trả về đúng chỗ.',
      },
      en: {
        title: 'A debt you never took on',
        story:
          'They keep calling because someone you know borrowed through an app, or they send you money “by mistake” and then demand it back with interest. They threaten to post edited pictures and to call your workplace.',
        signs: [
          'You must pay for someone else because your number was in their contacts.',
          'Money appears in your account, and its message calls it a loan.',
          'Threats to post pictures or to call your family and employer.',
        ],
        advice:
          'You do not have to pay what you did not borrow. Keep the messages and numbers, then block them and tell the police. Do not spend money that came from nowhere or send it back yourself: ask your bank to return it.',
      },
    },
  },
  {
    id: 'utility',
    group: 'posing',
    sample:
      'Nhân viên điện lực thông báo: nhà anh chưa thanh toán tiền điện, sẽ bị cắt điện sau 2 giờ. Vui lòng kết bạn Zalo để được hướng dẫn cài ứng dụng thanh toán.',
    copy: {
      vi: {
        title: 'Dọa cắt điện, cắt nước',
        story:
          'Người gọi tự nhận là nhân viên điện, nước hoặc nhà mạng, nói bạn nợ cước và sắp bị cắt, rồi bảo kết bạn Zalo hoặc cài ứng dụng để đóng tiền.',
        signs: [
          'Dọa cắt ngay trong vài giờ.',
          'Bảo cài ứng dụng qua link gửi riêng.',
          'Xin số tài khoản, ảnh căn cước hoặc mã OTP.',
        ],
        advice:
          'Tự mở ứng dụng hoặc xem hóa đơn cũ để lấy số tổng đài rồi gọi hỏi. Đừng làm theo số vừa gọi.',
      },
      en: {
        title: 'Threat to cut the power',
        story:
          'The caller claims to be from the power, water or phone company, says a bill is overdue, and has you add them on Zalo or install an app to pay.',
        signs: [
          'A threat to cut you off within hours.',
          'An app to install from a private link.',
          'A request for your bank account, ID card or OTP.',
        ],
        advice:
          'Open the company app, or call the number on an old bill. Do not follow the number that called you.',
      },
    },
  },
  {
    id: 'hospital',
    group: 'posing',
    sample:
      'Con anh bị tai nạn ở trường, đang cấp cứu trong bệnh viện. Anh chuyển khoản gấp 20 triệu tiền viện phí để bác sĩ mổ ngay.',
    copy: {
      vi: {
        title: 'Báo con đang cấp cứu',
        story:
          'Người gọi tự nhận là giáo viên hoặc bác sĩ, nói con bạn đang cấp cứu và cần chuyển tiền ngay thì mới mổ được.',
        signs: [
          'Gọi vào giờ học, khi bạn không ở cạnh con.',
          'Giục chuyển tiền vào tài khoản cá nhân.',
          'Không cho bạn cúp máy để hỏi lại.',
        ],
        advice:
          'Cúp máy và gọi cho giáo viên của con. Bệnh viện vẫn cấp cứu trước, không đợi tiền chuyển khoản.',
      },
      en: {
        title: 'Your child is in hospital',
        story:
          'The caller claims to be a teacher or a doctor and says your child needs surgery, but only once you have sent money.',
        signs: [
          'A call during school hours, when your child is not with you.',
          'Pressure to pay into a personal account.',
          'They do not let you hang up and check.',
        ],
        advice:
          'Hang up and call the teacher you know. Hospitals treat emergencies first and do not wait for a transfer.',
      },
    },
  },
  {
    id: 'shop',
    group: 'trade',
    sample:
      'Xả kho cuối năm, nồi chiên chính hãng còn 199k, chỉ còn 5 suất. Đặt tại https://dien-may-xa-kho.top, chuyển khoản trước để giữ giá, không ship COD.',
    copy: {
      vi: {
        title: 'Web, trang bán hàng giả',
        story:
          'Trang web hoặc trang mạng xã hội giống cửa hàng lớn, bán rẻ hơn hẳn nơi khác. Bạn chuyển tiền trước rồi không nhận được hàng, hoặc nhận hàng khác.',
        signs: [
          'Rẻ hơn nhiều so với cửa hàng quen, hối vì sắp hết.',
          'Bắt chuyển khoản trước, không cho nhận hàng rồi trả tiền.',
          'Tài khoản nhận tiền đứng tên cá nhân. Trang mới lập hoặc khóa bình luận.',
        ],
        advice:
          'Mua trong ứng dụng của sàn hoặc trang chính hãng do bạn tự mở. Người lạ đòi cọc hay trả trước thì chọn nhận hàng, mở xem rồi trả.',
      },
      en: {
        title: 'Fake online shops',
        story:
          'A website or social media page looks like a big store and is far cheaper than others. You pay first, then nothing arrives, or something else does.',
        signs: [
          'Much cheaper than shops you know, and about to sell out.',
          'You must transfer the money first, with no payment on delivery.',
          'The account is in a person’s name. The page is new or has comments turned off.',
        ],
        advice:
          'Buy inside a marketplace app or on the brand’s own site, opened by yourself. When a stranger wants money first, ask to open the parcel and then pay.',
      },
    },
  },
  {
    id: 'ticket',
    group: 'trade',
    sample:
      'Vé máy bay Tết giá rẻ, chỉ còn 3 suất. Anh chuyển khoản trước 50% giữ chỗ trong hôm nay, tối em gửi mã vé.',
    copy: {
      vi: {
        title: 'Vé máy bay, phòng khách sạn giá rẻ',
        story:
          'Trang mạng xã hội đăng vé hoặc phòng rẻ hơn hẳn nơi khác, nhận tiền cọc rồi chặn bạn, hoặc gửi mã giữ chỗ chưa thanh toán.',
        signs: [
          'Giá rẻ bất thường vào dịp lễ, Tết.',
          'Chỉ nhận chuyển khoản vào tài khoản cá nhân.',
          'Giục đặt cọc vì sắp hết chỗ.',
        ],
        advice:
          'Mua trên trang của hãng hoặc đại lý bạn tự tìm. Có mã vé thì nhập vào trang của hãng để kiểm tra.',
      },
      en: {
        title: 'Cheap flights and hotel rooms',
        story:
          'A social media page offers tickets or rooms far below the usual price, takes a deposit and blocks you, or sends a booking code that was never paid for.',
        signs: [
          'Prices too low for a holiday season.',
          'Only transfers to a personal account.',
          'Pressure to pay a deposit before it sells out.',
        ],
        advice:
          'Buy on the website of the airline or an agent you found yourself. Check a booking code on the airline website.',
      },
    },
  },
  {
    id: 'romance',
    group: 'online',
    sample:
      'Anh gửi quà từ nước ngoài về tặng em, trong đó có nhiều tiền. Hải quan đang giữ, em đóng phí thông quan 15 triệu giúp anh nhé.',
    copy: {
      vi: {
        title: 'Người yêu qua mạng',
        story:
          'Một người quen qua mạng, thường nói là lính, bác sĩ hoặc doanh nhân ở nước ngoài, tán tỉnh nhiều tuần rồi nhờ đóng phí nhận quà hoặc mượn tiền.',
        signs: [
          'Chưa từng gặp mặt, luôn có cớ để không gặp.',
          'Quà bị hải quan giữ, phải đóng phí mới nhận.',
          'Xin ảnh riêng tư, về sau dùng để dọa.',
        ],
        advice: 'Đừng gửi tiền hay ảnh riêng tư cho người chưa từng gặp. Hãy kể cho một người bạn tin tưởng.',
      },
      en: {
        title: 'Online romance',
        story:
          'Someone you met online, often a soldier, doctor or businessman abroad, courts you for weeks and then needs a fee paid for a gift, or a loan.',
        signs: [
          'You have never met, and there is always a reason not to.',
          'A gift held at customs until you pay a fee.',
          'Requests for private pictures, used later to threaten you.',
        ],
        advice:
          'Never send money or private pictures to someone you have not met. Tell a person you trust about it.',
      },
    },
  },
  {
    id: 'buyer',
    group: 'trade',
    sample:
      'Chị ơi em đã chuyển khoản mua hàng rồi ạ. Chị bấm https://nhan-tien-nhanh.top/nhan rồi đăng nhập ngân hàng để nhận tiền giúp em.',
    copy: {
      vi: {
        title: 'Người mua giả gửi link nhận tiền',
        story:
          'Người đang đăng bán hàng được hỏi mua rất nhanh, rồi nhận một link hoặc mã QR “để nhận tiền”. Trang đó lấy mật khẩu và mã OTP.',
        signs: [
          'Muốn nhận tiền mà phải đăng nhập hoặc nhập OTP.',
          'Không xem hàng, không trả giá, trả tiền ngay.',
          'Gửi ảnh chuyển khoản nhưng tài khoản chưa có tiền.',
        ],
        advice: 'Nhận tiền chỉ cần số tài khoản. Không nhập mật khẩu hay OTP theo link người mua gửi.',
      },
      en: {
        title: 'Fake buyer with a link to get paid',
        story:
          'Someone buys what you are selling at once, then sends a link or QR code “to receive the money”. The page takes your password and OTP.',
        signs: [
          'You must sign in or enter an OTP to receive money.',
          'No questions about the item and no haggling.',
          'A picture of a transfer, but no money in your account.',
        ],
        advice:
          'Receiving money only needs your account number. Never enter a password or OTP on a buyer’s link.',
      },
    },
  },
  {
    id: 'receipt',
    group: 'trade',
    sample:
      'Em chuyển khoản 3 triệu rồi nha shop, bill đây ạ. Ngân hàng đang lỗi nên tiền về chậm, shop giao hàng cho xe ôm giúp em ngay, em đang gấp.',
    copy: {
      vi: {
        title: 'Biên lai chuyển khoản giả',
        story:
          'Người mua đưa ảnh chuyển khoản thành công rồi hối lấy hàng, hoặc nói chuyển dư và xin trả lại. Ảnh đó làm giả rất dễ, còn tiền chưa hề vào.',
        signs: [
          'Có ảnh chuyển khoản nhưng số dư của bạn không đổi.',
          'Đổ lỗi cho ngân hàng chậm và hối giao hàng.',
          'Nói chuyển nhầm, chuyển dư rồi xin trả lại ngay.',
        ],
        advice:
          'Chỉ giao hàng hoặc trả tiền dư khi tự mở ứng dụng ngân hàng và thấy tiền đã vào. Bán ở quầy thì thỉnh thoảng xem mã QR có bị dán đè không.',
      },
      en: {
        title: 'Fake transfer receipts',
        story:
          'A buyer shows a picture of a finished transfer and hurries you to hand over the goods, or says they paid too much and wants some back. Such a picture is easy to fake, and no money has arrived.',
        signs: [
          'A picture of a transfer, but your balance has not changed.',
          'They blame a slow bank and hurry you to send the goods.',
          'They say they paid too much and want it back at once.',
        ],
        advice:
          'Hand over goods or change only after you open your banking app and see the money. At a counter, check now and then that no one has stuck another QR code over yours.',
      },
    },
  },
  {
    id: 'vote',
    group: 'online',
    sample:
      'Em ơi bình chọn cho bé nhà chị thi vẽ với nhé. Em vào https://binhchon-betho.top/vote rồi đăng nhập Facebook để bỏ phiếu.',
    copy: {
      vi: {
        title: 'Nhờ bình chọn để chiếm tài khoản',
        story:
          'Tài khoản của người quen nhắn nhờ bình chọn, xem ảnh hay nhận quà. Trang đó đòi đăng nhập, rồi kẻ gian chiếm tài khoản và đi mượn tiền bạn bè.',
        signs: [
          'Link đòi đăng nhập Facebook, Zalo hay Google để bỏ phiếu.',
          'Hỏi xin mã xác nhận vừa gửi về điện thoại.',
          'Hỏi “video này có phải bạn không?” kèm một link.',
          'Người quen bỗng nhắn khác giọng thường ngày.',
        ],
        advice: 'Gọi điện hỏi lại người đó. Không đăng nhập, không đọc mã xác nhận cho ai.',
      },
      en: {
        title: 'Vote for me, then your account is taken',
        story:
          'A friend’s account asks you to vote, look at a photo or claim a gift. The page asks you to sign in; the account is taken over and used to borrow money from friends.',
        signs: [
          'A link that needs your Facebook, Zalo or Google sign-in to vote.',
          'A request for the code just sent to your phone.',
          'The question “is this you in the video?” with a link.',
          'A friend who suddenly does not sound like themselves.',
        ],
        advice: 'Call that person. Do not sign in, and never read a verification code to anyone.',
      },
    },
  },
  {
    id: 'malware',
    group: 'online',
    sample:
      'Mời anh chị dự tiệc cưới của hai cháu. Thiệp có bản đồ và giờ đón khách, anh chị tải tệp thiepmoi.apk về mở giúp nhé.',
    copy: {
      vi: {
        title: 'Thiệp mời, tệp lạ cài mã độc',
        story:
          'Tin gửi thiệp cưới, thư mời, hóa đơn hay giấy báo dưới dạng tệp hoặc link. Mở ra thì máy cài một ứng dụng lạ. Khi bạn cho nó đủ quyền, nó đọc được tin nhắn, mã OTP và tự bấm trong ứng dụng ngân hàng.',
        signs: [
          'Tệp có đuôi .apk, trong khi thiệp thật là ảnh hoặc trang web.',
          'Điện thoại hỏi cho cài từ nguồn không xác định, hoặc xin quyền Trợ năng.',
          'Người gửi xưng hô khác mọi khi và né nghe điện thoại.',
        ],
        advice:
          'Gọi hỏi người gửi trước khi mở. Lỡ cài rồi thì tắt mạng ngay và dùng máy khác gọi ngân hàng.',
      },
      en: {
        title: 'An invitation or file that installs malware',
        story:
          'A wedding card, an invitation, a bill or a notice comes as a file or a link. Opening it installs an unknown app. Once you grant what it asks for, it reads your messages and OTPs and taps inside your banking app by itself.',
        signs: [
          'The file ends in .apk, while a real card is a picture or a web page.',
          'Your phone asks to install from unknown sources, or the app wants Accessibility access.',
          'The sender does not sound like themselves and avoids a call.',
        ],
        advice:
          'Call the sender before you open it. If you installed it, turn off the network at once and call your bank from another phone.',
      },
    },
  },
  {
    id: 'qrlogin',
    group: 'online',
    sample:
      'Chị ơi em đang thi giải thưởng của trường, chị mở Zalo quét giúp em mã QR này với, chỉ 5 giây thôi ạ. Mã sắp hết hạn rồi chị.',
    copy: {
      vi: {
        title: 'Nhờ quét mã QR để chiếm Zalo',
        story:
          'Có người gửi ảnh mã QR, nói quét để nhận quà, xem clip hoặc giúp họ một tay. Đó là mã đăng nhập trên máy tính của họ: quét bằng Zalo, Telegram hay WhatsApp rồi bấm đồng ý là họ vào được tài khoản của bạn, đọc tin nhắn và đi mượn tiền bạn bè, không cần mật khẩu hay OTP.',
        signs: [
          'Bảo mở đúng Zalo hoặc Telegram để quét, thay vì máy ảnh.',
          'Giục quét ngay vì mã sắp hết hạn.',
          'Quét xong ứng dụng hỏi có đồng ý đăng nhập trên thiết bị khác không.',
        ],
        advice:
          'Chỉ quét mã đăng nhập hiện trên máy của chính bạn. Lỡ quét rồi thì vào phần thiết bị đang đăng nhập, đăng xuất máy lạ, đổi mật khẩu và báo cho bạn bè.',
      },
      en: {
        title: 'Scan this QR code, then your account is theirs',
        story:
          'Someone sends a picture of a QR code and says it brings a gift, shows a clip or helps them out. It is the sign-in code of their computer: scan it with Zalo, Telegram or WhatsApp, agree, and they are in your account, reading your messages and borrowing money from friends, without a password or an OTP.',
        signs: [
          'You must scan it with Zalo or Telegram, not with the camera.',
          'Hurry, because the code is about to expire.',
          'After the scan, the app asks whether to sign in on another device.',
        ],
        advice:
          'Only scan a sign-in code that your own computer shows. If you scanned one, open the list of signed-in devices, sign the unknown one out, change your password and warn your friends.',
      },
    },
  },
  {
    id: 'sextortion',
    group: 'online',
    sample:
      'Anh đã quay lại cuộc gọi video nhạy cảm của em. Chuyển 20 triệu trong hôm nay, không anh phát tán clip cho gia đình và đồng nghiệp.',
    copy: {
      vi: {
        title: 'Dọa phát tán ảnh, clip riêng tư',
        story:
          'Kẻ gian dụ gọi video hoặc ghép mặt vào ảnh, clip, rồi đòi tiền để không gửi cho người quen. Trả một lần thì họ đòi tiếp.',
        signs: [
          'Đe gửi cho gia đình, bạn bè, công ty.',
          'Đòi tiền gấp, thường bằng chuyển khoản hoặc tiền ảo.',
          'Bắt giữ kín, không cho hỏi ai.',
        ],
        advice:
          'Đừng trả tiền. Chụp lại tin nhắn, chặn tài khoản, báo công an và kể cho một người bạn tin tưởng.',
      },
      en: {
        title: 'Threats to share private pictures',
        story:
          'Someone lures you into a video call, or puts your face into pictures, then demands money not to send them to people you know. Paying once brings more demands.',
        signs: [
          'A threat to send them to family, friends or your workplace.',
          'Money wanted urgently, often by transfer or cryptocurrency.',
          'Orders to keep it to yourself.',
        ],
        advice:
          'Do not pay. Keep the messages, block the account, report it to the police and tell a person you trust.',
      },
    },
  },
  {
    id: 'account',
    group: 'money',
    sample:
      'Bên em thuê lại tài khoản ngân hàng không dùng, trả 1 triệu mỗi tháng. Anh chỉ cần mở tài khoản rồi giao thẻ và mã đăng nhập cho em.',
    copy: {
      vi: {
        title: 'Thuê, mua tài khoản ngân hàng',
        story:
          'Có người trả tiền để mượn, thuê hoặc mua tài khoản ngân hàng, SIM của bạn. Tài khoản đó được dùng để nhận tiền lừa của người khác, còn giấy tờ thì đứng tên bạn.',
        signs: [
          'Trả tiền chỉ để bạn mở tài khoản, không phải làm gì thêm.',
          'Đòi giao thẻ, SIM, mật khẩu hoặc quét khuôn mặt hộ.',
          'Nhờ nhận tiền rồi chuyển tiếp để lấy hoa hồng.',
        ],
        advice:
          'Đừng giao tài khoản cho ai: việc này trái luật và công an sẽ tìm tới bạn trước. Lỡ giao rồi thì gọi ngân hàng khóa ngay và trình báo.',
      },
      en: {
        title: 'Renting or buying bank accounts',
        story:
          'Someone pays to borrow, rent or buy your bank account or SIM. It then receives money taken from other victims, while the papers are in your name.',
        signs: [
          'Payment just for opening an account, with nothing else to do.',
          'They want the card, the SIM, the password or a scan of your face.',
          'You are asked to receive money and pass it on for a commission.',
        ],
        advice:
          'Never hand over an account: it is against the law, and the police will come to you first. If you already did, have the bank lock it now and report it.',
      },
    },
  },
  {
    id: 'sim',
    group: 'posing',
    sample:
      'Em gọi từ nhà mạng, thuê bao của anh chưa chính chủ, sẽ bị khóa hai chiều sau 2 giờ. Anh làm theo em hướng dẫn để xác thực khuôn mặt ngay nhé.',
    copy: {
      vi: {
        title: 'Dọa khóa SIM, đòi xác thực thuê bao',
        story:
          'Người gọi xưng là nhân viên nhà mạng, nói SIM chưa chính chủ và sắp bị khóa, rồi hướng dẫn bạn bấm link, cài ứng dụng hoặc đọc mã. Họ nhắm tới số điện thoại của bạn, vì mã OTP ngân hàng gửi về đó.',
        signs: [
          'Hạn rất ngắn, như sau 2 giờ hoặc ngay trong ngày.',
          'Đòi mã OTP, ảnh căn cước hoặc quay khuôn mặt qua cuộc gọi.',
          'Gửi link hoặc ứng dụng ngoài kho chính thức.',
          'Bảo bấm dãy số bắt đầu bằng *21*, tức là chuyển cuộc gọi của bạn sang máy của họ.',
          'Bảo nhắn “DS…” gửi 901 để “nâng cấp SIM”, tức là chuyển số của bạn sang SIM của họ.',
        ],
        advice:
          'Hãy cúp máy rồi tự xem trong VNeID, ứng dụng của nhà mạng hoặc ra cửa hàng. SIM bỗng mất sóng thì gọi ngay nhà mạng và ngân hàng bằng máy khác.',
      },
      en: {
        title: 'Threats to block your SIM',
        story:
          'A caller posing as your carrier says the SIM is not registered to you and will be blocked, then walks you through a link, an app or a code. They are after your number, because the bank sends its OTP there.',
        signs: [
          'A very short deadline, such as two hours or today.',
          'Requests for an OTP, a picture of your ID or a scan of your face during the call.',
          'A link or an app from outside the official store.',
          'A code to dial that starts with *21*, which sends your calls to their phone.',
          'A text such as “DS…” to 901 to “upgrade the SIM”, which moves your number to their SIM.',
        ],
        advice:
          'Hang up and check in VNeID, in the app of the carrier or at one of its shops. If the SIM suddenly loses its signal, call the carrier and your bank from another phone at once.',
      },
    },
  },
  {
    id: 'benefit',
    group: 'posing',
    sample:
      'Công đoàn thông báo: đoàn viên đăng ký nhận hỗ trợ Tết 1.500.000đ tại link sau, đăng nhập tài khoản ngân hàng để nhận tiền. Hạn cuối hôm nay.',
    copy: {
      vi: {
        title: 'Thưởng Tết, hỗ trợ Tết giả',
        story:
          'Tin mượn tên phòng nhân sự, công đoàn, phường hoặc bảo hiểm xã hội, báo có tiền thưởng, quà hay trợ cấp cuối năm và gửi link để tra cứu hoặc đăng ký.',
        signs: [
          'Gửi từ tài khoản cá nhân, không phải kênh quen của công ty hay phường.',
          'Phải đăng nhập ngân hàng, nhập OTP hoặc đóng phí mới được nhận.',
          'Hối làm ngay, nếu không sẽ mất phần.',
        ],
        advice:
          'Hãy hỏi thẳng phòng nhân sự, công đoàn hoặc phường. Nhận tiền chỉ cần số tài khoản, không bao giờ cần mật khẩu hay OTP.',
      },
      en: {
        title: 'Fake Tet bonuses and allowances',
        story:
          'A message in the name of the HR office, the union, the ward or social insurance says a year-end bonus, gift or allowance is waiting, with a link to look it up or register.',
        signs: [
          'It comes from a personal account, not from a channel your company or ward uses.',
          'You must sign in to your bank, enter an OTP or pay a fee to receive it.',
          'You will lose your share unless you act now.',
        ],
        advice:
          'Ask the HR office, the union or the ward directly. Receiving money takes an account number only, never a password or an OTP.',
      },
    },
  },
  {
    id: 'recovery',
    group: 'money',
    sample:
      'Văn phòng luật nhận lấy lại tiền bị lừa đảo qua mạng, cam kết thu hồi 100%. Anh đóng phí hồ sơ 2 triệu trước để bên em làm việc với ngân hàng.',
    copy: {
      vi: {
        title: 'Hứa lấy lại tiền đã bị lừa',
        story:
          'Kẻ gian tìm người vừa mất tiền, xưng là luật sư, công an mạng hoặc chuyên gia, hứa lấy lại tiền rồi thu phí. Nạn nhân bị lừa thêm lần nữa.',
        signs: [
          'Cam kết lấy lại được toàn bộ tiền.',
          'Thu phí hồ sơ, thuế hoặc phí mở khóa trước.',
          'Quảng cáo trên Facebook, Telegram, hoặc tự nhắn cho bạn dù bạn chưa hỏi.',
        ],
        advice:
          'Không ai cam kết được việc này. Hãy báo ngân hàng và công an nơi bạn ở, và đừng trả thêm khoản nào.',
      },
      en: {
        title: 'A promise to recover lost money',
        story:
          'They look for people who just lost money, pose as lawyers, cyber police or experts, and promise to get it back for a fee. The victim is robbed a second time.',
        signs: [
          'A guarantee that all the money will come back.',
          'A filing fee, a tax or an unlocking fee to pay first.',
          'Ads on Facebook or Telegram, or a message you never asked for.',
        ],
        advice:
          'Nobody can guarantee this. Tell your bank and your local police, and do not pay anything more.',
      },
    },
  },
];
