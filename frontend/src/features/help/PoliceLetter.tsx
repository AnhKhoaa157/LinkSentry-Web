import { createPortal } from 'react-dom';

/** What the letter takes over from the page, in its order, with the words that lead each line. */
const LINES = [
  ['when', 'Thời gian chuyển tiền'],
  ['amount', 'Số tiền'],
  ['from', 'Chuyển từ'],
  ['to', 'Chuyển tới'],
  ['contact', 'Họ liên lạc với tôi qua'],
  ['story', 'Diễn biến'],
] as const;

/** Left empty on purpose: a website has no need to know these, so they are written by hand. */
const BY_HAND = ['Tôi tên là', 'Ngày sinh', 'Số căn cước', 'Nơi ở hiện nay', 'Điện thoại'];

const ATTACHED = [
  'Sao kê hoặc biên lai chuyển tiền',
  'Ảnh chụp tin nhắn, cuộc gọi',
  'Địa chỉ web, trang cá nhân của họ',
  'Giấy tờ khác',
];

interface PoliceLetterProps {
  readonly facts: Readonly<Record<(typeof LINES)[number][0], string>>;
}

/**
 * A letter to the police, on paper only: the screen never shows it, and while it is there it is
 * what the page prints. Always in Vietnamese, the language of whoever receives it.
 */
export function PoliceLetter({ facts }: PoliceLetterProps) {
  return createPortal(
    <article className="police-letter" lang="vi">
      <p className="police-letter-center">
        <strong>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</strong>
        <br />
        <strong>Độc lập - Tự do - Hạnh phúc</strong>
      </p>
      <h1>ĐƠN TRÌNH BÁO</h1>
      <p className="police-letter-center">Về việc nghi bị lừa chuyển tiền</p>
      <Line name="Kính gửi: Công an" />
      {BY_HAND.map((name) => (
        <Line key={name} name={`${name}:`} />
      ))}
      <p>Tôi xin trình báo sự việc sau:</p>
      {LINES.map(([field, name]) =>
        facts[field].trim() === '' ? (
          <Line key={field} name={`${name}:`} />
        ) : (
          <p key={field}>
            {name}: {facts[field].trim()}
          </p>
        ),
      )}
      <p>
        Tôi đề nghị cơ quan công an xem xét, xác minh và giải quyết theo quy định của pháp luật. Tôi cam đoan
        những điều trên là đúng sự thật.
      </p>
      <p>Giấy tờ kèm theo:</p>
      <ul>
        {ATTACHED.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
      <p className="police-letter-signature">
        Ngày ...... tháng ...... năm ..........
        <br />
        <strong>Người trình báo</strong>
        <br />
        (Ký, ghi rõ họ tên)
      </p>
    </article>,
    document.body,
  );
}

function Line({ name }: { readonly name: string }) {
  return (
    <p className="police-letter-line">
      {name} <span />
    </p>
  );
}
