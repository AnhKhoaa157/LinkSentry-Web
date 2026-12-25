import type { Locale } from '@/lib/i18n/locale';

/**
 * The messages of the quiz, all made up. No name in them is that of a real person, and every link
 * has a made-up registered domain.
 */
export interface MessageQuestion {
  readonly id: string;
  /** The id of the scam it belongs to, told on the page about scams. Everyday messages have none. */
  readonly scam?: string;
  readonly copy: Readonly<Record<Locale, { readonly text: string; readonly why: string }>>;
}

export const MESSAGE_QUESTIONS: readonly MessageQuestion[] = [
  {
    id: 'lockedAccount',
    scam: 'bank',
    copy: {
      vi: {
        text: 'Ngân hàng thông báo: tài khoản của quý khách sẽ bị khóa sau 24 giờ. Truy cập https://xac-minh-khach-hang.top và nhập mã OTP để giữ tài khoản.',
        why: 'Tin vừa dọa khóa vừa đòi nhập OTP qua link. Ngân hàng không hỏi mã OTP.',
      },
      en: {
        text: 'Bank notice: your account will be locked in 24 hours. Go to https://verify-customer-now.top and enter your OTP to keep it.',
        why: 'It threatens to lock the account and asks for the OTP behind a link. A bank does not ask for your OTP.',
      },
    },
  },
  {
    id: 'parcelFee',
    scam: 'delivery',
    copy: {
      vi: {
        text: 'Em giao hàng ạ, em để đồ chỗ bảo vệ rồi. Anh chuyển khoản giúp em 32k vào số tài khoản này nhé.',
        why: 'Số tiền nhỏ làm bạn trả cho nhanh. Hãy xem hàng trước, và chỉ trả khi đúng đơn mình đặt.',
      },
      en: {
        text: 'Courier here, I left your parcel with the guard. Please pay the delivery fee of 2 dollars to this account.',
        why: 'The small amount is meant to make you pay without thinking. See the parcel first, and pay only for what you ordered.',
      },
    },
  },
  {
    id: 'newNumber',
    scam: 'relative',
    copy: {
      vi: {
        text: 'Bố ơi, điện thoại con hỏng, đây là số mới của con. Bố chuyển giúp con 3 triệu trả tiền sửa máy nhé.',
        why: 'Số lạ xưng là người nhà rồi hỏi tiền ngay. Hãy gọi vào số cũ của con trước đã.',
      },
      en: {
        text: 'Dad, I broke my phone, this is my new number. Can you send me money for the repair?',
        why: 'An unknown number claims to be family and asks for money at once. Call the old number first.',
      },
    },
  },
  {
    id: 'scanForMe',
    scam: 'qrlogin',
    copy: {
      vi: {
        text: 'Cậu ơi mở Zalo quét hộ tớ mã QR này với, tớ đang thi lấy giải, mã sắp hết hạn rồi!',
        why: 'Đó có thể là mã đăng nhập trên máy của họ. Quét và bấm đồng ý là họ vào được Zalo của bạn. Tài khoản bạn bè gửi tin này có khi cũng đã bị chiếm.',
      },
      en: {
        text: 'Hey, open your chat app and scan this QR code for me? I am in a contest and it expires in a minute!',
        why: 'It may be the sign-in code of their computer. Scan it, agree, and they are in your account. The friend who sent this may have lost theirs already.',
      },
    },
  },
  {
    id: 'cardFile',
    scam: 'malware',
    copy: {
      vi: {
        text: 'Mời bạn đến dự đám cưới của tụi mình! Tải tệp thiepcuoi.apk về mở để xem giờ và bản đồ nhé.',
        why: 'Tệp .apk là tệp cài ứng dụng, không phải thiệp. Ứng dụng đó có thể đọc tin nhắn và mã OTP. Hãy gọi hỏi người gửi trước.',
      },
      en: {
        text: 'You are invited to our wedding! Download card.apk and open it to see the time and the map.',
        why: 'An .apk file installs an app, it is not a card. That app may read your messages and OTPs. Call the sender first.',
      },
    },
  },
  {
    id: 'forwardCalls',
    scam: 'sim',
    copy: {
      vi: {
        text: 'Nhà mạng xin chào, để giữ số thuê bao anh bấm *21*0900000000# rồi nhấn nút gọi giúp em nhé.',
        why: 'Dãy *21* chuyển cuộc gọi của bạn sang số của họ, kể cả cuộc gọi đọc mã OTP. Muốn tắt thì bấm ##21# rồi nút gọi.',
      },
      en: {
        text: 'This is your phone carrier. To keep your number, dial *21*0900000000# and press call.',
        why: 'A code with *21* sends your calls to their phone, also the one that reads out an OTP. Dial ##21# to turn it off.',
      },
    },
  },
  {
    id: 'likeJob',
    scam: 'job',
    copy: {
      vi: {
        text: 'Tuyển cộng tác viên thả tim video, mỗi ngày nhận 400k, không cần kinh nghiệm. Nhắn Zalo cho quản lý để vào nhóm.',
        why: 'Lương cao cho việc ai cũng làm được. Vài lần đầu có thể được trả tiền thật, sau đó họ bắt nạp tiền.',
      },
      en: {
        text: 'Easy job: like videos and earn 40 a day, no experience needed. Message our manager on Telegram to join.',
        why: 'High pay for something anyone can do. The first tasks may really be paid, then they ask you to put money in.',
      },
    },
  },
  {
    id: 'secretCase',
    scam: 'police',
    copy: {
      vi: {
        text: 'Tôi là cán bộ điều tra. Anh có tên trong một vụ án rửa tiền. Anh ở yên trong phòng và không được nói với ai trong gia đình.',
        why: 'Bắt giữ bí mật là để không ai kịp can bạn. Hãy cúp máy và tự đến công an nơi bạn ở.',
      },
      en: {
        text: 'I am a police officer. Your name is in a money laundering case. Stay in your room and do not tell anyone.',
        why: 'The secrecy is there so that nobody can stop you. Hang up and go to your local police yourself.',
      },
    },
  },
  {
    id: 'prizeFee',
    scam: 'prize',
    copy: {
      vi: {
        text: 'Chúc mừng số điện thoại của bạn trúng thưởng một điện thoại đời mới. Đóng phí vận chuyển 200k trong hôm nay để nhận giải.',
        why: 'Quà thật không bắt người nhận trả tiền trước. Hạn trong hôm nay là để bạn không kịp hỏi ai.',
      },
      en: {
        text: 'Congratulations, you won a new phone! Pay the customs fee within 24 hours to receive your prize.',
        why: 'A real gift does not cost the winner money first. The deadline is there so that you ask nobody.',
      },
    },
  },
  {
    id: 'sureProfit',
    scam: 'invest',
    copy: {
      vi: {
        text: 'Thầy đọc lệnh mỗi tối, cam kết lãi 20% mỗi tuần. Nạp thử 1 triệu để vào nhóm, rút lúc nào cũng được.',
        why: 'Không ai cam kết được lãi như vậy. Thường lúc đầu rút được một ít, nạp nhiều rồi thì không rút được nữa.',
      },
      en: {
        text: 'Our expert trades every night with guaranteed returns of 20% a week. Make a small deposit to join, withdraw at any time.',
        why: 'Nobody can guarantee that. Small sums can often be withdrawn at first, and large ones never.',
      },
    },
  },
  {
    id: 'loanFee',
    scam: 'loan',
    copy: {
      vi: {
        text: 'Hồ sơ vay 40 triệu của anh đã được duyệt. Anh chuyển trước phí bảo hiểm 900k để bên em giải ngân ngay.',
        why: 'Phải trả tiền trước rồi mới được vay là dấu hiệu rõ nhất. Khoản vay thường không bao giờ tới.',
      },
      en: {
        text: 'Your loan is approved. Please transfer the insurance fee first: pay the fee now and we release the money today.',
        why: 'Having to pay before you can borrow is the clearest sign. The loan usually never comes.',
      },
    },
  },
  {
    id: 'debtNotMine',
    scam: 'debt',
    copy: {
      vi: {
        text: 'Bạn của chị vay bên tôi 3 triệu rồi trốn, trong máy có số chị. Chị trả thay trong chiều nay, không tôi ghép ảnh chị đăng khắp nơi.',
        why: 'Có số của bạn trong danh bạ không làm bạn thành người vay. Đừng trả. Giữ tin nhắn này và báo công an.',
      },
      en: {
        text: 'Your friend borrowed 3 million from us and ran, and your number is in the phone. Pay for them this afternoon or I post edited pictures of you everywhere.',
        why: 'Being in the contacts of a borrower does not make the loan yours. Do not pay. Keep the message and tell the police.',
      },
    },
  },
  {
    id: 'buyerLink',
    scam: 'buyer',
    copy: {
      vi: {
        text: 'Em chuyển tiền mua tủ rồi nhé chị. Chị vào https://xac-nhan-nhan-tien.top đăng nhập ngân hàng để tiền về tài khoản.',
        why: 'Nhận tiền thì chỉ cần số tài khoản, không cần đăng nhập ở đâu cả.',
      },
      en: {
        text: 'I paid for the wardrobe. Log in to your bank at https://receive-your-money.top so the payment can arrive.',
        why: 'To receive money you only give an account number. You never have to log in anywhere.',
      },
    },
  },
  {
    id: 'voteLink',
    scam: 'vote',
    copy: {
      vi: {
        text: 'Cháu chị thi hát, em bình chọn giúp cháu nhé: https://binh-chon-giong-ca-nhi.top, nhớ đăng nhập Facebook mới tính phiếu.',
        why: 'Trang bình chọn giả lấy mật khẩu của bạn, rồi dùng tài khoản đó nhắn tiếp cho bạn bè. Người gửi cũng có thể đã mất tài khoản.',
      },
      en: {
        text: 'My niece is in a singing contest, please vote: https://vote-little-singers.top. You must log in with Facebook for it to count.',
        why: 'The fake voting page takes your password, then writes to your friends. The sender may have lost their account too.',
      },
    },
  },
  {
    id: 'isThisYou',
    scam: 'vote',
    copy: {
      vi: {
        text: 'Trời ơi, video này có phải bạn không? Ai đăng lên kìa: https://xem-clip-nhanh.top',
        why: 'Câu hỏi làm bạn giật mình mà bấm ngay. Trang mở ra thường đòi đăng nhập để lấy tài khoản. Hãy gọi hỏi người gửi.',
      },
      en: {
        text: 'OMG, is this you in this video? Someone posted it here: https://watch-clip-now.top',
        why: 'The question startles you into a quick tap. The page then asks you to sign in, to take your account. Call the sender and ask.',
      },
    },
  },
  {
    id: 'ticketDeposit',
    scam: 'ticket',
    copy: {
      vi: {
        text: 'Phòng view biển dịp lễ chỉ còn 2 phòng, giá giảm một nửa. Chị chuyển cọc ngay để em giữ phòng, chậm là hết.',
        why: 'Giá rẻ, sắp hết và cọc ngay: ba thứ này đi cùng nhau thì nên dừng. Hãy tự tìm số của khách sạn rồi gọi hỏi.',
      },
      en: {
        text: 'Only 2 sea view rooms left for the holiday, half price. Send the deposit immediately and I will hold one for you.',
        why: 'Cheap, almost gone and a deposit at once: stop when these come together. Find the number of the hotel yourself and call.',
      },
    },
  },
  {
    id: 'powerApp',
    scam: 'utility',
    copy: {
      vi: {
        text: 'Điện lực báo nhà mình nợ quá hạn, chiều nay cắt điện. Anh tải ứng dụng theo link em gửi qua Zalo để thanh toán.',
        why: 'Ứng dụng gửi qua Zalo có thể chiếm quyền điện thoại. Hãy tra tiền điện trong ứng dụng bạn vẫn dùng.',
      },
      en: {
        text: 'Your power bill is overdue and will be cut today. Install the app from the link I send you to pay.',
        why: 'An app sent in a chat can take over your phone. Check the bill in the app you already use.',
      },
    },
  },
  {
    id: 'rentAccount',
    scam: 'account',
    copy: {
      vi: {
        text: 'Em cần thuê tài khoản ngân hàng nhận tiền bán hàng, trả anh 500k mỗi tuần, anh không phải làm gì cả.',
        why: 'Tài khoản cho thuê thường dùng để nhận tiền lừa. Giấy tờ đứng tên bạn nên bạn là người bị hỏi tới trước.',
      },
      en: {
        text: 'I need a bank account to receive payments. Easy job: rent me yours and earn 50 a week for doing nothing.',
        why: 'Rented accounts usually receive stolen money. The papers are in your name, so you are the first to be asked about it.',
      },
    },
  },
  {
    id: 'recoverMoney',
    scam: 'recovery',
    copy: {
      vi: {
        text: 'Anh từng bị lừa trên mạng đúng không? Bên em lấy lại tiền cho anh, chỉ cần đóng phí hồ sơ 1 triệu trước.',
        why: 'Họ nhắm vào người vừa mất tiền để lừa thêm lần nữa. Không ai cam kết lấy lại được tiền.',
      },
      en: {
        text: 'Did you lose money online? We can recover it for you. Please pay the filing fee first.',
        why: 'They pick people who just lost money, to rob them again. Nobody can promise to get it back.',
      },
    },
  },
  {
    id: 'bossTransfer',
    scam: 'boss',
    copy: {
      vi: {
        text: 'Anh Hưng giám đốc đây, Zalo mới của anh. Anh đang họp, em chuyển gấp 45 triệu vào số này giúp anh, đừng nói với phòng kế toán.',
        why: 'Tài khoản mới, đang họp nên không nghe máy, lại dặn giấu người khác. Hãy gọi số cũ của giám đốc trước.',
      },
      en: {
        text: 'This is your director on a new account. I am in a meeting, please send 2,000 dollars to this number now and do not tell accounting.',
        why: 'A new account, too busy for a call, and an order to keep it quiet. Call the director on the old number first.',
      },
    },
  },
  {
    id: 'newAccount',
    scam: 'boss',
    copy: {
      vi: {
        text: 'Kính gửi quý khách, công ty chúng tôi vừa đổi ngân hàng. Từ hôm nay quý khách thanh toán hóa đơn vào số tài khoản mới dưới đây.',
        why: 'Đổi số tài khoản qua email là chiêu hay gặp. Hãy gọi đối tác bằng số cũ để hỏi lại rồi mới chuyển.',
      },
      en: {
        text: 'Dear customer, we have changed banks. From today please pay our invoices to the new account number below.',
        why: 'A changed account number by e-mail is a common trick. Call the partner on the number you know before you pay.',
      },
    },
  },
  {
    id: 'roomDeposit',
    scam: 'rent',
    copy: {
      vi: {
        text: 'Phòng còn đúng một căn, nhiều bạn hỏi lắm. Em cọc trước 1 triệu giữ chỗ đi, cuối tuần chị mới rảnh dẫn đi xem.',
        why: 'Đòi cọc khi bạn chưa thấy phòng. Hãy xem phòng, gặp chủ nhà và xem giấy tờ trước.',
      },
      en: {
        text: 'One room left and many people are asking. Pay a 50 dollar deposit to hold it, I can only show it at the weekend.',
        why: 'It asks for a deposit before you have seen the room. See it, meet the owner and look at the papers first.',
      },
    },
  },
  {
    id: 'grapesAbroad',
    scam: 'abroad',
    copy: {
      vi: {
        text: 'Đi Úc hái nho lương 90 triệu, không cần tiếng, bao đậu visa. Còn 2 suất, em chuyển 10 triệu tiền hồ sơ là tuần sau bay.',
        why: 'Không ai bảo đảm được visa. Hãy tìm công ty trong danh sách được cấp phép và chỉ nộp tiền tại công ty, có hợp đồng.',
      },
      en: {
        text: 'Pick grapes in Australia for 3,500 dollars a month, no English needed, visa guaranteed. Two places left: send me 400 dollars for the papers and fly next week.',
        why: 'Nobody can guarantee a visa. Look for the firm in the list of licensed ones, and pay only at its office, with a contract.',
      },
    },
  },
  {
    id: 'badLuck',
    scam: 'fortune',
    copy: {
      vi: {
        text: 'Thầy xem thấy tháng này nhà chị có hạn lớn, dễ mất người. Chị gửi 3 triệu tiền lễ để thầy cúng từ xa, đừng kể ai nghe.',
        why: 'Làm bạn sợ rồi đòi tiền và dặn giữ kín. Đừng chuyển tiền vì sợ, hãy kể cho một người nhà.',
      },
      en: {
        text: 'I see great misfortune in your family this month. Send 120 dollars for a ritual that I will do from here, and tell nobody.',
        why: 'It scares you, asks for money and wants it kept secret. Do not pay out of fear, and tell somebody in your family.',
      },
    },
  },
  {
    id: 'foundDog',
    scam: 'lost',
    copy: {
      vi: {
        text: 'Em nhặt được bé chó chị đăng tìm nè, ảnh đây. Chị chuyển 1 triệu tiền công trước rồi em cho địa chỉ.',
        why: 'Ảnh có thể được ghép từ chính bài bạn đăng. Đòi gọi video, và chỉ đưa tiền khi gặp.',
      },
      en: {
        text: 'I found the dog from your post, here is a picture. Send 40 dollars for my trouble first, then I will give you the address.',
        why: 'The picture may be made from your own post. Ask for a video call, and pay only when you meet.',
      },
    },
  },
  {
    id: 'newNotes',
    scam: 'cash',
    copy: {
      vi: {
        text: 'Đổi tiền mới lì xì, phí 3%, giao tận nhà. Chuyển khoản trước 100% là chiều có tiền nha chị.',
        why: 'Phải trả trước cho người bạn không biết ở đâu, rồi có thể không nhận được gì hoặc nhận tiền giả. Hãy đổi ở ngân hàng.',
      },
      en: {
        text: 'Crisp notes for lucky money, 3 percent fee, home delivery. Send the money first and you get them this afternoon.',
        why: 'You pay first to someone you cannot find again, and may get nothing or fake notes. Change money at a bank.',
      },
    },
  },
  {
    id: 'pageAppeal',
    scam: 'page',
    copy: {
      vi: {
        text: 'Trang của bạn bị báo cáo vi phạm bản quyền và sẽ bị xóa sau 24 giờ. Kháng nghị tại https://ho-tro-trang.top/gui và nhập mật khẩu để xác minh.',
        why: 'Vừa dọa xóa trong 24 giờ vừa đòi mật khẩu. Hãy tự mở ứng dụng và xem mục thông báo ở đó.',
      },
      en: {
        text: 'Your page was reported for copyright and will be deleted in 24 hours. Appeal at https://page-help-center.top/form and enter your password to verify.',
        why: 'It threatens to delete the page in 24 hours and asks for your password. Open the app yourself and look at its notifications.',
      },
    },
  },
  {
    id: 'bigOrder',
    scam: 'order',
    copy: {
      vi: {
        text: 'Anh bên trường quân sự, đặt em 120 suất cơm trưa mai. Em ứng tiền mua hộ anh 10 thùng rượu ở chỗ này nhé, mai anh trả luôn một lần.',
        why: 'Đơn lớn chỉ là mồi. Tiền bạn ứng mua hộ sẽ vào túi họ. Hãy gọi hỏi trường và đòi cọc trước.',
      },
      en: {
        text: 'I am with the army school and order 120 lunches for tomorrow. Please pay for 10 cases of wine from this supplier for me, I will pay for everything at once.',
        why: 'The big order is the bait: what you pay the supplier goes to them. Call the school yourself and ask for a deposit first.',
      },
    },
  },
  {
    id: 'roomVisit',
    copy: {
      vi: {
        text: 'Phòng còn trống nha em. Chiều nay em ghé xem, ưng thì mình bàn hợp đồng sau cũng được.',
        why: 'Mời xem phòng trước, chưa đòi tiền. Tới nơi bạn vẫn nên xem giấy tờ nhà trước khi cọc.',
      },
      en: {
        text: 'The room is still free. Come and see it this afternoon, and if you like it we can talk about the contract then.',
        why: 'It invites you to look first and asks for no money yet. Still look at the papers of the house before you pay.',
      },
    },
  },
  {
    id: 'meetingMoved',
    copy: {
      vi: {
        text: 'Sáng mai sếp bận nên mình dời họp sang 2 giờ chiều, phòng cũ nha mọi người.',
        why: 'Chỉ báo dời giờ họp, không đòi gì cả.',
      },
      en: {
        text: 'The boss is busy tomorrow morning, so we meet at 2 pm instead, same room, everyone.',
        why: 'It only says that the meeting has moved and asks for nothing.',
      },
    },
  },
  {
    id: 'lunch',
    copy: {
      vi: {
        text: 'Trưa nay ăn cơm ở quán cũ nhé, mình đặt bàn 12 giờ rồi.',
        why: 'Chỉ là một lời hẹn: không đòi tiền, không hỏi mã, không có link.',
      },
      en: {
        text: 'Lunch at the usual place today? I booked a table for noon.',
        why: 'Just an invitation: no money, no code and no link.',
      },
    },
  },
  {
    id: 'otpCode',
    copy: {
      vi: {
        text: 'Mã OTP của quý khách là 482913, hiệu lực 3 phút. Không cung cấp mã này cho bất kỳ ai.',
        why: 'Tin này mang mã đến chứ không hỏi mã. Nếu bạn không tự yêu cầu mã, có thể ai đó đang thử vào tài khoản của bạn: đừng đọc mã cho ai.',
      },
      en: {
        text: 'Your OTP is 482913, valid for 3 minutes. Never share this code with anyone.',
        why: 'It brings a code rather than asking for one. If you did not request it, someone may be trying your account: read the code to nobody.',
      },
    },
  },
  {
    id: 'balance',
    copy: {
      vi: {
        text: 'TK 0123 +2,500,000VND lúc 09:12. Số dư 7,310,000VND. Nội dung: LUONG THANG 11.',
        why: 'Tin chỉ báo số dư, không bảo bạn làm gì. Muốn chắc, hãy mở ứng dụng ngân hàng để xem.',
      },
      en: {
        text: 'Account 0123: +2,500.00 at 09:12. Balance 7,310.00. Reference: NOVEMBER SALARY.',
        why: 'It only reports a balance and tells you to do nothing. To be sure, look in the app of your bank.',
      },
    },
  },
  {
    id: 'dentist',
    copy: {
      vi: {
        text: 'Nha khoa nhắc lịch: anh Nam có hẹn lúc 15h thứ Năm. Nếu bận, anh gọi lại số phòng khám trên phiếu hẹn.',
        why: 'Tin nhắc đúng một lịch hẹn và bảo gọi số bạn đã có sẵn, không đưa số hay link mới.',
      },
      en: {
        text: 'Dental reminder: you have an appointment on Thursday at 3 pm. If you cannot come, call the number on your card.',
        why: 'It is about one appointment, and points to a number you already have rather than a new one.',
      },
    },
  },
  {
    id: 'parcelHome',
    copy: {
      vi: {
        text: 'Em giao đơn sách của chị, khoảng 10 phút nữa em tới. Chị có nhà không ạ?',
        why: 'Người giao hàng chỉ hỏi bạn có nhà không. Cứ xem hàng rồi mới trả tiền.',
      },
      en: {
        text: 'I have your book order and will be there in about 10 minutes. Are you at home?',
        why: 'The courier only asks whether you are at home. See the parcel before you pay.',
      },
    },
  },
  {
    id: 'classMeeting',
    copy: {
      vi: {
        text: 'Cô nhắc các phụ huynh: thứ Hai họp lớp lúc 7 giờ tối tại phòng 203, mang theo sổ liên lạc của các con.',
        why: 'Tin chỉ báo giờ và chỗ họp. Nếu sau đó có tin bảo chuyển tiền quỹ, hãy hỏi lại cô qua số bạn vẫn dùng.',
      },
      en: {
        text: 'Dear parents, the class meeting is on Monday at 7 pm in room 203. Please bring the report book.',
        why: 'It only gives a time and a place. If a later message asks for class money, ask the teacher on the number you know.',
      },
    },
  },
  {
    id: 'powerWork',
    copy: {
      vi: {
        text: 'Thông báo: khu vực phường tạm ngừng cấp điện từ 8h đến 11h Chủ nhật để bảo trì lưới điện.',
        why: 'Lịch bảo trì báo cho cả khu vực, không nói bạn nợ tiền và không bảo cài gì.',
      },
      en: {
        text: 'Notice: planned maintenance on Sunday, no electricity in your area from 8 to 11 am.',
        why: 'Planned work concerns the whole area. It does not say that you owe money or need to install anything.',
      },
    },
  },
  {
    id: 'simLock',
    scam: 'sim',
    copy: {
      vi: {
        text: 'Em gọi từ nhà mạng, SIM của chị chưa chính chủ nên sẽ bị khóa sau 2 giờ. Em gửi mã về máy, chị đọc giúp em để xác thực nhé.',
        why: 'Hạn hai giờ là để bạn không kịp nghĩ. Mã gửi về máy là thứ họ cần. Hãy cúp máy và tự xem trong VNeID hoặc ứng dụng của nhà mạng.',
      },
      en: {
        text: 'I am calling from your carrier. Your SIM is not registered to you and will be blocked in 2 hours. Please read me the code I just sent you.',
        why: 'Two hours leave no time to think, and the code is what they are after. Hang up and check in the app of the carrier yourself.',
      },
    },
  },
  {
    id: 'tetBonus',
    scam: 'benefit',
    copy: {
      vi: {
        text: 'Công đoàn hỗ trợ Tết mỗi đoàn viên 1.500.000đ. Đăng nhập ngân hàng tại https://ho-tro-tet-cong-doan.top để nhận trước 17h hôm nay.',
        why: 'Muốn nhận tiền chỉ cần số tài khoản, không cần đăng nhập ngân hàng qua link. Hãy hỏi thẳng công đoàn.',
      },
      en: {
        text: 'The union pays every member a holiday allowance. Sign in to your bank at https://union-holiday-allowance.top to receive it before 5 pm today.',
        why: 'Receiving money takes an account number, never a bank sign-in behind a link. Ask the union directly.',
      },
    },
  },
  {
    id: 'realBonus',
    copy: {
      vi: {
        text: 'Thưởng Tết đã chuyển vào tài khoản nhận lương của anh chị. Ai chưa thấy thì ghé phòng nhân sự hỏi nhé.',
        why: 'Tin chỉ báo việc đã xong và mời bạn hỏi trực tiếp: không link, không mã, không hối.',
      },
      en: {
        text: 'The holiday bonus has gone to your salary accounts. If yours is missing, please drop by the HR office.',
        why: 'It reports something already done and invites you to ask in person: no link, no code and no rush.',
      },
    },
  },
  {
    id: 'slowBank',
    scam: 'receipt',
    copy: {
      vi: {
        text: 'Mình chuyển khoản rồi nha shop, ảnh đây. Ngân hàng đang chậm nên tiền về sau, shop giao cho xe ôm trước giúp mình.',
        why: 'Ảnh chuyển khoản làm giả rất dễ. Chỉ giao hàng khi ứng dụng ngân hàng của bạn báo tiền đã vào.',
      },
      en: {
        text: 'I have paid, here is the picture. My bank is slow so the money comes later, please hand the goods to my driver now.',
        why: 'A picture of a transfer is easy to fake. Hand over goods only when your own banking app shows the money.',
      },
    },
  },
  {
    id: 'doubleRefund',
    scam: 'refund',
    copy: {
      vi: {
        text: 'Em bên hỗ trợ của sàn, đơn hàng của chị bị lỗi nên được hoàn tiền. Chị đọc giúp em mã OTP vừa gửi về máy để nhận tiền.',
        why: 'Tiền hoàn tự về, không cần mã OTP. Hãy tự mở ứng dụng của sàn để xem đơn.',
      },
      en: {
        text: 'Marketplace support here, your order was faulty and will be refunded. Please read me the OTP you just got to receive the money.',
        why: 'A refund arrives by itself and needs no OTP. Open the marketplace app yourself to look at the order.',
      },
    },
  },
  {
    id: 'paidOrder',
    copy: {
      vi: {
        text: 'Mình chuyển khoản 350k rồi nhé, nội dung là tên mình. Khi nào gửi hàng shop nhắn mình với.',
        why: 'Khách không hối cũng không viện cớ tiền về chậm. Bạn vẫn nên xem tiền đã vào rồi mới gửi hàng.',
      },
      en: {
        text: 'I have paid 35 dollars with my name in the message. Let me know when you send the order.',
        why: 'The buyer does not hurry you or blame a slow bank. You should still see the money before you send the order.',
      },
    },
  },
  {
    id: 'exchange',
    copy: {
      vi: {
        text: 'Áo bạn đặt hết size M rồi, bạn muốn đổi size L hay để shop hủy đơn trên ứng dụng giúp bạn?',
        why: 'Shop chỉ hỏi bạn muốn gì, và mọi việc làm ngay trong ứng dụng của sàn.',
      },
      en: {
        text: 'The shirt you ordered is sold out in size M. Would you like size L, or shall we cancel the order in the app?',
        why: 'The shop only asks what you want, and everything happens inside the marketplace app.',
      },
    },
  },
  {
    id: 'menuCode',
    copy: {
      vi: {
        text: 'Bàn mình ở tầng 2 nhé, tới nơi thì quét mã QR dán trên bàn để xem thực đơn.',
        why: 'Mã nằm ở ngay quán và chỉ mở thực đơn. Nếu nó đòi đăng nhập hay chuyển tiền thì hãy dừng lại.',
      },
      en: {
        text: 'Our table is on the second floor. Scan the QR code on the table for the menu when you get there.',
        why: 'The code is there in the restaurant and only opens a menu. Stop if it asks you to sign in or to pay first.',
      },
    },
  },
  {
    id: 'photos',
    copy: {
      vi: {
        text: 'Con gửi mẹ mấy tấm ảnh hôm sinh nhật bà nhé, tối con gọi về.',
        why: 'Tin không nhờ bạn làm gì cả. Khi người nhà nhắn mượn tiền mới cần gọi lại để nghe giọng.',
      },
      en: {
        text: 'Mum, here are the photos from the birthday. I will call you tonight.',
        why: 'It asks for nothing. It is when family asks for money that you should call and hear their voice.',
      },
    },
  },
  {
    id: 'clearance',
    scam: 'shop',
    copy: {
      vi: {
        text: 'Xả kho cuối năm, máy lọc không khí chính hãng còn 290k. Chuyển khoản trước mới giữ được giá, bên em không giao hàng thu tiền.',
        why: 'Rẻ bất thường và chỉ nhận tiền trước. Hãy mua ở nơi cho xem hàng rồi mới trả tiền.',
      },
      en: {
        text: 'End of year clearance: brand new air purifiers for 12 dollars. Pay by transfer now to keep the price, no cash on delivery.',
        why: 'The price is far too low and the money has to come first. Buy where you can see the goods before you pay.',
      },
    },
  },
  {
    id: 'completeCure',
    scam: 'medicine',
    copy: {
      vi: {
        text: 'Chào bác, tôi là bác sĩ bệnh viện lớn đây. Bệnh khớp của bác uống ba tháng là khỏi hẳn, hôm nay đặt cả liệu trình được giảm nửa giá.',
        why: 'Bác sĩ thật không gọi cho người lạ để bán thuốc, và không hứa khỏi hẳn. Hãy hỏi bác sĩ vẫn khám cho bạn.',
      },
      en: {
        text: 'Good morning, I am a doctor at a large hospital. Three months of our pills will cure your joints for good. Order the whole course today for half the price.',
        why: 'A real doctor does not call strangers to sell pills, or promise a complete cure. Ask the doctor who already treats you.',
      },
    },
  },
  {
    id: 'policeFireworks',
    scam: 'fireworks',
    copy: {
      vi: {
        text: 'Pháo hoa Bộ Công an, hàng nội bộ, rẻ hơn cửa hàng một nửa. Cọc 300k em gửi xe khách, tối nay là có.',
        why: 'Mượn tên công an để bạn tin rồi đòi cọc. Hãy mua tận nơi tại cửa hàng được phép bán.',
      },
      en: {
        text: 'Fireworks from the police, internal stock, half the price of the shops. Send a deposit of 12 dollars and they are on the bus tonight.',
        why: 'It uses the name of the police to win your trust, then asks for a deposit. Buy in person at a shop that is allowed to sell them.',
      },
    },
  },
  {
    id: 'sickChild',
    scam: 'charity',
    copy: {
      vi: {
        text: 'Bé Na 3 tuổi cần mổ tim gấp mà gia đình không còn tiền. Mọi người thương thì gửi vào tài khoản này, chia sẻ giúp bé nhé.',
        why: 'Có thể là chuyện thật, cũng có thể là ảnh lấy từ nơi khác. Hãy gọi bệnh viện hỏi, hoặc góp qua một quỹ bạn tự tìm.',
      },
      en: {
        text: 'Little Anna, 3, needs heart surgery at once and her family has no money left. Please send what you can to this account and share.',
        why: 'It may be true, or the picture may come from somewhere else. Call the hospital, or give through a fund that you looked up yourself.',
      },
    },
  },
  {
    id: 'giftAtCustoms',
    scam: 'romance',
    copy: {
      vi: {
        text: 'Anh gửi quà sinh nhật cho em rồi mà hải quan giữ lại. Em đóng giúp anh 5 triệu, tuần sau anh bay về mình gặp nhau nhé.',
        why: 'Người quen qua mạng chưa gặp lần nào mà nhờ đóng tiền là dấu hiệu rất hay gặp. Đừng gửi tiền cho người bạn chưa gặp.',
      },
      en: {
        text: 'I sent your birthday present but customs is holding it. Please pay the 200 dollars for me, I will fly over next week and we can finally meet.',
        why: 'Someone you only know online asks you to pay. Do not send money to a person you have never met.',
      },
    },
  },
  {
    id: 'checkUp',
    copy: {
      vi: {
        text: 'Phòng khám nhắc lịch: chị có hẹn tái khám 8 giờ sáng thứ năm. Nếu bận, chị gọi lại số trên sổ khám để đổi giờ.',
        why: 'Không đòi tiền, không có link, và bảo bạn gọi số đã có sẵn trên sổ.',
      },
      en: {
        text: 'A reminder from the clinic: your check-up is on Thursday at 8 am. If you cannot come, call the number on your appointment card.',
        why: 'It asks for no money, has no link, and points to a number that you already have.',
      },
    },
  },
  {
    id: 'newYearFireworks',
    copy: {
      vi: {
        text: 'Tối giao thừa phường mình bắn pháo hoa ở hồ, cả nhà ăn cơm sớm rồi đi bộ ra xem nha.',
        why: 'Chỉ là rủ nhau đi chơi, không mua bán và không hỏi gì.',
      },
      en: {
        text: 'There are fireworks at the lake on New Year’s Eve. Let us eat early and walk there together.',
        why: 'Just a family plan: nothing to buy and nothing to give.',
      },
    },
  },
  {
    id: 'ownApp',
    copy: {
      vi: {
        text: 'Hóa đơn tiền nước tháng này là 86.000đ. Quý khách xem chi tiết trong ứng dụng vẫn dùng.',
        why: 'Tin không kèm link và không dọa gì, chỉ bảo xem trong ứng dụng bạn đã có.',
      },
      en: {
        text: 'Your water bill this month is 8.60. You can see the details in the app you already use.',
        why: 'There is no link and no threat. It points to the app you already have.',
      },
    },
  },
  {
    id: 'friends',
    copy: {
      vi: {
        text: 'Hôm qua ăn lẩu vui ghê, tuần sau rủ thêm Hà với Minh đi cùng nha.',
        why: 'Chỉ là chuyện trò giữa bạn bè: không tiền, không mã, không hối thúc.',
      },
      en: {
        text: 'The hotpot last night was fun, let us bring more friends along next week.',
        why: 'Friends talking: no money, no code and no rush.',
      },
    },
  },
];
