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
    id: 'boss',
    group: 'posing',
    sample:
      'Anh đang họp với đối tác, em chuyển gấp giúp anh 45 triệu vào tài khoản này để kịp ký hợp đồng. Chuyện này khoan nói với phòng kế toán nhé.',
    copy: {
      vi: {
        title: 'Giả sếp, đối tác đổi số tài khoản',
        story:
          'Tài khoản Zalo mang tên và ảnh của sếp nhờ chuyển tiền gấp hoặc mua thẻ cào. Hoặc email của đối tác, trường học báo từ nay đổi số tài khoản nhận tiền.',
        signs: [
          'Nhắn từ tài khoản mới kết bạn, hoặc bỗng nói khác ngày thường.',
          'Bận họp nên không nghe máy, giục làm ngay và dặn đừng nói với ai.',
          'Số tài khoản mới, đứng tên một người lạ.',
          'Địa chỉ email chỉ sai vài ký tự so với địa chỉ quen.',
        ],
        advice:
          'Gọi cho người đó bằng số bạn đã lưu, hoặc gặp tận mặt, trước khi chuyển. Đổi số tài khoản thì luôn phải hỏi lại.',
      },
      en: {
        title: 'Fake boss, or a partner’s “new” account number',
        story:
          'A chat account with the name and photo of your boss asks for an urgent transfer or for gift cards. Or an e-mail from a partner or a school says that payments now go to a new account.',
        signs: [
          'It writes from an account that befriended you only now, or suddenly sounds different.',
          'Too busy in a meeting to answer a call, in a hurry, and you are to tell nobody.',
          'A new account number in the name of a stranger.',
          'An e-mail address a few letters off the one you know.',
        ],
        advice:
          'Call the person on the number you already have, or ask face to face, before you pay. Always check a changed account number.',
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
    id: 'abroad',
    group: 'money',
    sample:
      'Tuyển gấp lao động đi Úc hái nho, lương 90 triệu một tháng, không cần tiếng, bao đậu visa. Anh chị nộp trước 10 triệu tiền hồ sơ giữ suất.',
    copy: {
      vi: {
        title: 'Đi làm nước ngoài, bao đậu visa',
        story:
          'Bài đăng hứa lương rất cao, không cần tiếng, xuất cảnh ngay. Người nhận hồ sơ tự nhận là cán bộ hoặc công ty có thật, thu tiền cọc, phí hồ sơ, visa, khám sức khỏe, rồi mất liên lạc. Có nơi bắt “chứng minh tài chính” rồi gửi ứng dụng giả.',
        signs: [
          'Hứa “bao đậu”, “bay ngay”, lương cao mà không cần tiếng hay tay nghề.',
          'Thu tiền vào tài khoản cá nhân, chỉ hẹn qua Zalo, Facebook.',
          'Không có hợp đồng, hoặc bảo đi bằng visa du lịch rồi ở lại làm.',
        ],
        advice:
          'Tự tìm tên công ty trong danh sách được cấp phép trên trang của Cục Quản lý lao động ngoài nước (dolab.moha.gov.vn), gọi theo số ở đó. Chỉ nộp tiền tại công ty, có hợp đồng và phiếu thu.',
      },
      en: {
        title: 'A job abroad, visa guaranteed',
        story:
          'A post promises very high pay, no language test and a quick departure. Whoever takes your papers claims to be an official or a real company, collects a deposit and fees for papers, visa and health check, then disappears. Some ask you to “prove your finances” and send a fake app.',
        signs: [
          '“Guaranteed” visas, leaving at once, and high pay with no language or skill needed.',
          'Money goes to a personal account, and they only meet on Zalo or Facebook.',
          'No contract, or you are told to travel on a tourist visa and stay to work.',
        ],
        advice:
          'Look for the company yourself in the list of licensed firms on the website of the Department of Overseas Labour (dolab.moha.gov.vn) and call the number there. Pay only at the company, with a contract and a receipt.',
      },
    },
  },
  {
    id: 'fortune',
    group: 'money',
    sample:
      'Nhà chị năm nay có đại hạn, để lâu ảnh hưởng tới con cái. Thầy cúng giải hạn online giúp, chị chuyển khoản 5 triệu tiền lễ trước tối nay.',
    copy: {
      vi: {
        title: 'Xem bói, cúng giải hạn qua mạng',
        story:
          'Trang xem bói miễn phí phán nhà bạn sắp gặp hạn, bị yểm bùa hay mắc duyên âm. Khi bạn đã lo, họ đòi tiền làm lễ từ xa, rồi nói lễ chưa xong và đòi thêm nhiều lần.',
        signs: [
          'Dọa tai họa sắp tới với bạn hoặc con cái.',
          'Đòi chuyển tiền lễ, mỗi lần một nhiều.',
          'Dặn đừng kể với người nhà kẻo mất thiêng.',
        ],
        advice:
          'Đừng chuyển tiền vì sợ. Tắt tin nhắn, kể cho một người nhà nghe. Nếu muốn làm lễ thì đến thẳng chùa hoặc nơi bạn biết.',
      },
      en: {
        title: 'Fortune telling and rituals online',
        story:
          'A page that tells fortunes for free says that bad luck or a curse is coming to your family. Once you worry, they ask for money for a ritual done from far away, then say that it is not finished and ask again and again.',
        signs: [
          'Threats of a disaster for you or your children.',
          'Money for a ritual, and a little more each time.',
          'You are told not to tell your family, or it will not work.',
        ],
        advice:
          'Do not pay out of fear. Close the chat and tell somebody in your family. If you want a ceremony, go in person to a temple or a place you know.',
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
    id: 'cash',
    group: 'money',
    sample:
      'Nhận đổi tiền mới lì xì Tết, phí chỉ 3%, giao tận nhà. Anh chị chuyển khoản cọc trước 50% em giữ seri đẹp cho.',
    copy: {
      vi: {
        title: 'Đổi tiền mới, tiền lì xì qua mạng',
        story:
          'Gần Tết, nhiều trang mời đổi tiền mới, tiền lẻ, tờ tiền lạ để lì xì. Bạn chuyển cọc rồi bị chặn, nhận thiếu tiền, hoặc nhận phải tiền giả.',
        signs: [
          'Phí thấp, giao tận nhà, nhưng phải chuyển tiền trước.',
          'Chỉ liên lạc qua mạng xã hội, không có địa chỉ.',
          'Rao bán “tiền giống thật” hoặc tỷ lệ đổi có lời.',
        ],
        advice:
          'Hãy đổi tiền ở ngân hàng. Đổi tiền ăn chênh lệch là trái quy định, và người mua tiền giả cũng phạm luật.',
      },
      en: {
        title: 'New banknotes for Tet, bought online',
        story:
          'Before Tet, many pages offer crisp notes, small change or unusual notes for lucky money. You pay a deposit and are blocked, get less than agreed, or are handed fake notes.',
        signs: [
          'A low fee and home delivery, but you pay first.',
          'Reachable only through social media, with no address.',
          '“Notes just like real ones”, or an exchange that leaves you with more than you gave.',
        ],
        advice:
          'Change money at a bank. Trading notes for a profit breaks the rules, and buying fake ones is a crime too.',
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
    id: 'medicine',
    group: 'trade',
    sample:
      'Chào bác, tôi là bác sĩ ở bệnh viện trung ương. Bệnh tiểu đường của bác chữa khỏi tận gốc được, bác chuyển khoản trước 50% liệu trình 3 tháng để giữ giá giảm.',
    copy: {
      vi: {
        title: 'Bác sĩ trên mạng bán thuốc "chữa khỏi hẳn"',
        story:
          'Người gọi điện hoặc video quảng cáo xưng là bác sĩ, lương y của bệnh viện lớn, dọa bệnh sắp nặng rồi bán liệu trình đắt tiền. Hình bác sĩ thường bị lấy trộm hoặc cắt ghép, còn hàng gửi về chỉ là thực phẩm chức năng.',
        signs: [
          'Hứa chữa khỏi hẳn tiểu đường, huyết áp, xương khớp.',
          'Bác sĩ lạ gọi trước, biết tên hoặc bệnh của bạn.',
          'Giục mua cả liệu trình để được giảm giá.',
        ],
        advice:
          'Đừng tự bỏ thuốc đang uống. Hỏi bác sĩ vẫn khám cho bạn, hoặc gọi số tổng đài trên trang của bệnh viện để hỏi có người đó không.',
      },
      en: {
        title: 'Online doctors selling a "complete cure"',
        story:
          'A caller or a video ad claims to be a doctor from a large hospital, warns that your illness will get worse and sells an expensive course of treatment. The doctor in the picture is often stolen or edited in, and what arrives is only a food supplement.',
        signs: [
          'A promise to cure diabetes, blood pressure or joint pain for good.',
          'A doctor you do not know calls first, and knows your name or illness.',
          'Pressure to buy the whole course to get the discount.',
        ],
        advice:
          'Do not stop the medicine you take. Ask the doctor who already treats you, or call the number on the website of the hospital and ask whether that person works there.',
      },
    },
  },
  {
    id: 'fireworks',
    group: 'trade',
    sample:
      'Pháo hoa Bộ Công an hàng nội bộ, giá rẻ bằng nửa cửa hàng, cọc 500k gửi xe khách trong ngày, không cần giấy tờ.',
    copy: {
      vi: {
        title: 'Bán pháo hoa Tết trên mạng',
        story:
          'Trang mạng xã hội hoặc web tự nhận bán "pháo hoa Bộ Công an", "hàng nội bộ", kèm ảnh người mặc sắc phục. Bạn đặt cọc xong thì bị chặn, hoặc nhận về pháo không rõ nguồn gốc, có khi là pháo nổ.',
        signs: [
          'Gắn tên, logo công an hoặc quân đội để bạn tin.',
          'Rẻ hơn hẳn cửa hàng, chỉ nhận cọc qua chuyển khoản.',
          'Khoe giao kín đáo, không cần giấy tờ.',
        ],
        advice:
          'Mua tận nơi tại cửa hàng được phép bán, đừng cọc cho người lạ trên mạng. Pháo nổ là hàng cấm: người mua cũng có thể bị phạt.',
      },
      en: {
        title: 'Holiday fireworks sold online',
        story:
          'A page or website claims to sell "Ministry of Public Security fireworks" or "internal stock", with photos of people in uniform. After the deposit you are blocked, or get fireworks of unknown origin, sometimes illegal firecrackers.',
        signs: [
          'The name or logo of the police or the army, to win your trust.',
          'Far cheaper than a shop, with a deposit by transfer only.',
          'Promises of discreet delivery and no papers.',
        ],
        advice:
          'Buy in person at a shop that is allowed to sell them, and pay no deposit to a stranger online. Firecrackers are banned in Vietnam: the buyer can be fined too.',
      },
    },
  },
  {
    id: 'rent',
    group: 'trade',
    sample:
      'Phòng trọ full nội thất ngay trung tâm chỉ 1tr8, đang có nhiều người hỏi. Em chuyển khoản cọc 1 triệu giữ phòng, chiều anh dẫn đi xem.',
    copy: {
      vi: {
        title: 'Phòng trọ giá rẻ, đòi cọc trước',
        story:
          'Tin đăng có ảnh đẹp, giá rẻ hơn hẳn quanh đó. Người đăng giục chuyển tiền giữ chỗ rồi chặn bạn, hoặc thuê một căn nhà rồi giả làm chủ, nhận cọc của nhiều người.',
        signs: [
          'Giá rẻ bất thường so với khu đó.',
          'Đòi cọc trước khi cho xem phòng, vì “đang có nhiều người hỏi”.',
          'Tránh cho xem giấy tờ nhà hoặc giấy ủy quyền.',
        ],
        advice: 'Đến xem phòng, gặp chủ nhà và xem giấy tờ rồi mới đặt cọc. Lấy giấy nhận cọc có chữ ký.',
      },
      en: {
        title: 'A cheap room, deposit first',
        story:
          'A listing has lovely pictures and a price far below the area. The poster rushes you to pay to hold it and then blocks you, or rents one house, plays the owner and takes deposits from many people.',
        signs: [
          'A price too low for the area.',
          'A deposit before you may see the room, because “many people are asking”.',
          'They avoid showing papers for the house or a letter of authority.',
        ],
        advice:
          'See the room, meet the owner and look at the papers before you pay a deposit. Get a signed receipt.',
      },
    },
  },
  {
    id: 'land',
    group: 'trade',
    sample:
      'Chủ kẹt tiền bán gấp lô đất ngộp bằng nửa giá, sổ hồng riêng. Anh chuyển khoản cọc 50 triệu giữ chỗ hôm nay, mai có người khác lấy mất.',
    copy: {
      vi: {
        title: 'Đất bán gấp giá rẻ, đặt cọc giữ chỗ',
        story:
          'Người bán hoặc môi giới rao giá rẻ hơn hẳn, nói chủ đang cần tiền và giục đặt cọc ngay. Có khi giấy tờ là giả, người nhận cọc không phải chủ, hoặc một lô được bán cho nhiều người.',
        signs: [
          'Giá thấp hơn nhiều so với quanh đó, giục cọc trong ngày.',
          'Chỉ cho xem ảnh chụp sổ, hẹn xem bản gốc sau.',
          'Người nhận tiền không phải người đứng tên trên sổ.',
        ],
        advice:
          'Chưa xem đất và sổ gốc thì chưa cọc. Hỏi thửa đất tại văn phòng đăng ký đất đai hoặc phòng công chứng, và chỉ giao tiền cho người đứng tên.',
      },
      en: {
        title: 'Cheap land, pay to hold it',
        story:
          'A seller or agent offers a price far below the area, says that the owner needs money and rushes you to pay a deposit. The papers may be fake, the one who takes the deposit may not be the owner, or one plot is sold to many people.',
        signs: [
          'A price far below the area, and a deposit due today.',
          'Only a photo of the title; the original comes “later”.',
          'The money goes to someone whose name is not on the title.',
        ],
        advice:
          'Pay no deposit before you have seen the land and the original title. Ask about the plot at the land registry or a notary, and pay only the person named on the title.',
      },
    },
  },
  {
    id: 'lost',
    group: 'trade',
    sample:
      'Em đang giữ con chó của chị nè. Chị chuyển trước 2 triệu tiền chuộc rồi em gửi địa chỉ qua đón, có nhiều người hỏi mua lắm.',
    copy: {
      vi: {
        title: 'Nhặt được đồ, giữ thú cưng, đòi tiền chuộc',
        story:
          'Bạn đăng tin tìm chó mèo, ví hoặc giấy tờ bị mất. Người lạ nhắn rằng đang giữ, gửi một tấm ảnh rồi đòi chuyển tiền trước. Ảnh có thể được ghép bằng AI từ chính ảnh bạn đăng, và họ không giữ gì cả.',
        signs: [
          'Đòi tiền trước khi cho xem tận mắt hoặc gọi video.',
          'Ảnh giống hệt ảnh bạn đã đăng, chỉ khác khung cảnh.',
          'Dọa bán hoặc làm hại nếu không chuyển ngay.',
        ],
        advice:
          'Đòi gọi video tại chỗ hoặc hỏi một đặc điểm bạn chưa đăng. Chỉ đưa tiền khi gặp và nhận lại, ở nơi đông người. Khi đăng tin, giữ lại một đặc điểm không nói ra.',
      },
      en: {
        title: 'A lost pet or wallet, money first',
        story:
          'You post about a lost pet, wallet or papers. A stranger says that they have it, sends a picture and asks for money first. The picture may be made with AI from your own post, and they have nothing.',
        signs: [
          'Money before you may see it in person or on a video call.',
          'A picture just like the one you posted, with another background.',
          'Threats to sell or hurt it unless you pay now.',
        ],
        advice:
          'Ask for a video call on the spot, or for a detail you did not post. Hand over money only when you meet and get it back, in a busy place. Keep one detail out of your post.',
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
        advice: 'Đừng gửi tiền hay ảnh riêng tư cho người chưa từng gặp. Hãy kể cho người mình tin tưởng.',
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
    id: 'order',
    group: 'trade',
    sample:
      'Anh bên đơn vị bộ đội, đặt 100 suất cơm cho chiều mai. Tiện em mua giúp anh 20 thùng lương khô chỗ này, em chuyển tiền trước, mai anh thanh toán một lần.',
    copy: {
      vi: {
        title: 'Giả bộ đội, trường học đặt hàng lớn',
        story:
          'Quán ăn, cửa hàng nhận đơn rất lớn từ người xưng là bộ đội, công an hoặc nhà trường. Sau đó họ nhờ mua hộ món khác ở một “chỗ quen” và chuyển tiền trước. Chỗ quen đó cũng là của họ.',
        signs: [
          'Đơn lớn, hứa thanh toán một lần, không chịu đặt cọc cho bạn.',
          'Nhờ mua hộ một mặt hàng quán bạn không bán.',
          'Gửi ảnh giấy tờ, con dấu hoặc ảnh chuyển khoản để làm tin.',
        ],
        advice:
          'Không ứng tiền mua hộ. Gọi đơn vị hoặc trường đó bằng số bạn tự tìm, và nhận cọc vào tài khoản rồi mới làm hàng.',
      },
      en: {
        title: 'Fake army or school with a big order',
        story:
          'A food stall or shop gets a very large order from someone who claims to be with the army, the police or a school. Then they ask you to buy something else from a “supplier” and pay first. That supplier is them too.',
        signs: [
          'A big order, to be paid all at once later, and no deposit for you.',
          'A request to buy goods that you do not sell.',
          'Pictures of papers, stamps or a transfer to win your trust.',
        ],
        advice:
          'Do not pay for goods on their behalf. Call the unit or school on a number you find yourself, and wait for a deposit in your account before you start.',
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
    id: 'page',
    group: 'online',
    sample:
      'Trang Facebook của bạn vi phạm bản quyền và sẽ bị vô hiệu hóa trong 24 giờ. Gửi kháng nghị tại https://khang-nghi-trang.top/gui rồi đăng nhập để giữ trang.',
    copy: {
      vi: {
        title: 'Dọa khóa Facebook, email, Netflix',
        story:
          'Tin hoặc email mượn tên Facebook, Apple, Google hay Netflix báo bạn vi phạm bản quyền, có người lạ đăng nhập, hoặc gói đã hết hạn. Link dẫn tới một trang giả để lấy mật khẩu, mã xác nhận hoặc số thẻ.',
        signs: [
          'Dọa khóa hoặc xóa tài khoản trong 24 giờ.',
          'Người gửi là một trang hay tài khoản thường, dù tên có chữ “Support”.',
          'Đòi mật khẩu, mã xác nhận hoặc số thẻ để “kháng nghị”.',
        ],
        advice:
          'Đừng bấm link. Tự mở ứng dụng và xem mục thông báo trong đó: nếu có chuyện thật, bạn sẽ thấy ở đấy.',
      },
      en: {
        title: 'Threats to close your Facebook, e-mail or Netflix',
        story:
          'A message in the name of Facebook, Apple, Google or Netflix says that you broke a copyright, that a stranger signed in, or that your plan expired. The link opens a fake page that takes your password, code or card number.',
        signs: [
          'A threat to close or delete the account within 24 hours.',
          'The sender is an ordinary page or account, even with “Support” in its name.',
          'A password, code or card number is needed to “appeal”.',
        ],
        advice:
          'Do not tap the link. Open the app yourself and look at its notifications: a real problem will be shown there.',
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
          'Đừng trả tiền. Chụp lại tin nhắn, chặn tài khoản, báo công an và kể cho người mình tin tưởng.',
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
    id: 'charity',
    group: 'posing',
    sample:
      'Bé Bi 3 tuổi cần mổ tim gấp mà gia đình không còn tiền. Mọi người chuyển khoản ủng hộ bé vào số tài khoản này, bao nhiêu cũng quý.',
    copy: {
      vi: {
        title: 'Kêu gọi từ thiện giả',
        story:
          'Sau bão lũ hoặc một ca bệnh thương tâm, kẻ gian lập trang giả của hội từ thiện, hoặc chép lại ảnh và câu chuyện có thật rồi thay bằng số tài khoản của mình.',
        signs: [
          'Tiền vào tài khoản cá nhân của một người lạ.',
          'Trang mới lập, hoặc nhiều lượt thích mà ít bình luận.',
          'Không có tên bệnh viện, địa phương hay người để hỏi lại.',
        ],
        advice:
          'Ủng hộ qua trang chính thức của tổ chức mà bạn tự tìm. Với một ca bệnh, hãy gọi bệnh viện hoặc địa phương để hỏi trước.',
      },
      en: {
        title: 'Fake charity appeals',
        story:
          'After a storm or a heartbreaking illness, scammers set up a page that copies a charity, or repost real pictures and a real story with their own account number.',
        signs: [
          'The money goes to the personal account of a stranger.',
          'The page is new, or has many likes and few comments.',
          'No hospital, place or person that you could ask.',
        ],
        advice:
          'Give through the official website of the charity, found by yourself. For a sick person, call the hospital or the local office first.',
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
