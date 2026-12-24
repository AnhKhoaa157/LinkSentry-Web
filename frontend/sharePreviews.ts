import type { Plugin } from 'vite';

const HOME = {
  title: 'LinkSentry: link này có gì đáng ngờ?',
  description:
    'Dán link hoặc cả tin nhắn để xem có gì đáng ngờ và vì sao. LinkSentry chỉ đọc chữ, không mở link.',
};

/** Pages people share on their own, with what a chat app should show for them. Some use the picture of the home page. */
const PAGES = {
  help: {
    image: 'share-help.jpg',
    title: 'Lỡ bấm rồi thì làm gì?',
    description: 'Việc cần làm ngay khi đã nhập mật khẩu, chuyển tiền, mất Zalo hoặc cài ứng dụng lạ.',
  },
  call: {
    title: 'Có người lạ đang gọi?',
    description: 'Một câu để nói rồi cúp máy, và cách tự kiểm tra người gọi xưng là ai.',
    image: 'share-home.jpg',
  },
  pay: {
    title: 'Sắp chuyển tiền?',
    description: 'Tám câu tự hỏi trong một phút trước khi bấm chuyển, và việc nên làm với từng câu.',
    image: 'share-home.jpg',
  },
  prepare: {
    title: 'Cài sẵn để khó bị lừa hơn',
    description: 'Mười việc làm trước trên điện thoại: hạn mức chuyển tiền, Zalo, ứng dụng lạ, người nhà.',
    image: 'share-home.jpg',
  },
  scams: {
    title: 'Các kiểu lừa hay gặp',
    description: 'Giả công an, giả ngân hàng, việc nhẹ lương cao… Dấu hiệu nhận ra và việc nên làm.',
    image: 'share-home.jpg',
  },
  official: {
    title: 'Tên miền chính thức',
    description: 'Trang thật của ngân hàng, cơ quan nhà nước, sàn mua sắm và mạng xã hội hay bị giả.',
    image: 'share-home.jpg',
  },
  quiz: {
    image: 'share-quiz.jpg',
    title: 'Link thật hay giả?',
    description: 'Mười link, hai phút. Bạn phân biệt được bao nhiêu?',
  },
};

function replaceAll(html: string, from: string, to: string): string {
  if (!html.includes(from)) {
    throw new Error(`index.html no longer contains "${from}"`);
  }
  return html.replaceAll(from, to);
}

/**
 * Chat apps read a page's `og:` tags without running its script, so a single `index.html` would
 * make every shared link look the same. This writes a copy for each page in `PAGES`, which
 * `vercel.json` serves at that address.
 */
export function sharePreviews(): Plugin {
  return {
    name: 'share-previews',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const index = bundle['index.html'];
      if (index?.type !== 'asset') {
        throw new Error('index.html is missing from the build');
      }
      for (const [page, { title, description, image }] of Object.entries(PAGES)) {
        let html = String(index.source);
        html = replaceAll(html, HOME.title, title);
        html = replaceAll(html, HOME.description, description);
        html = replaceAll(html, 'vercel.app/"', `vercel.app/${page}"`);
        html = replaceAll(html, 'share-home.jpg', image);
        this.emitFile({ type: 'asset', fileName: `${page}.html`, source: html });
      }
    },
  };
}
