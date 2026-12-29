export const locales = ['vi', 'en'] as const;

export type Locale = (typeof locales)[number];

export const ui = {
  en: {
    siteName: 'ECVN Daily Devotionals',
    description: 'Daily Scripture readings and reflections to help you walk with God each day.',
    navToday: "Today's Word",
    heroEyebrow: 'Daily Devotionals',
    heroTitle: 'Walk with God, one day at a time',
    heroSubtitle: "Short Scripture readings and reflections to anchor your day in God's Word.",
    latestDevotional: 'Latest devotional',
    readDevotional: 'Read devotional',
    previousDevotionals: 'Previous devotionals',
    viewModeLabel: 'View mode',
    viewModeList: 'List view',
    viewModeGrid: 'Grid view',
    viewModeCompact: 'Compact view',
    backToAll: 'All devotionals',
    copyMarkdown: 'Copy Markdown',
    copyText: 'Copy text',
    copyDateLabel: 'Date ',
    markdownCopied: 'Markdown copied',
    markdownCopyFailed: 'Could not copy Markdown',
    textCopied: 'Text copied',
    textCopyFailed: 'Could not copy text',
    newer: 'Newer',
    older: 'Older',
    moreDevotionals: 'More devotionals',
    footerVerse: '“Your word is a lamp to my feet and a light to my path.” — Psalm 119:105',
    footerSource: 'Content source',
    notFoundTitle: 'Page not found',
    notFoundDescription: 'The page you were looking for could not be found.',
    notFoundBody: "This page has moved or never existed. Return to today's devotional.",
    todayLoading: "Finding today's devotional…",
    todayNotFoundBody:
      'There is no devotional scheduled for today. Browse the other devotionals instead.',
    languageLabel: 'Language',
  },
  vi: {
    siteName: 'Tĩnh Nguyện Hằng Ngày ECVN',
    description:
      'Những đoạn Kinh Thánh và lời suy ngẫm hằng ngày giúp bạn bước đi với Chúa mỗi ngày.',
    navToday: 'Lời Chúa Hôm Nay',
    heroEyebrow: 'Tĩnh Nguyện Hằng Ngày',
    heroTitle: 'Bước đi với Chúa mỗi ngày',
    heroSubtitle:
      'Những đoạn Kinh Thánh ngắn và lời suy ngẫm giúp neo ngày của bạn trong Lời Chúa.',
    latestDevotional: 'Bài tĩnh nguyện mới nhất',
    readDevotional: 'Đọc bài tĩnh nguyện',
    previousDevotionals: 'Các bài tĩnh nguyện trước',
    viewModeLabel: 'Chế độ hiển thị',
    viewModeList: 'Dạng danh sách',
    viewModeGrid: 'Dạng lưới',
    viewModeCompact: 'Dạng thu gọn',
    backToAll: 'Tất cả bài tĩnh nguyện',
    copyMarkdown: 'Sao chép Markdown',
    copyText: 'Sao chép văn bản',
    copyDateLabel: 'Ngày ',
    markdownCopied: 'Đã sao chép Markdown',
    markdownCopyFailed: 'Không thể sao chép Markdown',
    textCopied: 'Đã sao chép văn bản',
    textCopyFailed: 'Không thể sao chép văn bản',
    newer: 'Mới hơn',
    older: 'Cũ hơn',
    moreDevotionals: 'Các bài khác',
    footerVerse:
      '“Lời Chúa là ngọn đèn cho chân tôi, ánh sáng cho đường lối tôi.” — Thi Thiên 119:105',
    footerSource: 'Nguồn nội dung',
    notFoundTitle: 'Không tìm thấy trang',
    notFoundDescription: 'Không thể tìm thấy trang bạn yêu cầu.',
    notFoundBody:
      'Trang này đã được di chuyển hoặc chưa từng tồn tại. Hãy trở về bài tĩnh nguyện hôm nay.',
    todayLoading: 'Đang tìm bài tĩnh nguyện hôm nay…',
    todayNotFoundBody:
      'Không có bài tĩnh nguyện nào cho ngày hôm nay. Hãy xem các bài tĩnh nguyện khác.',
    languageLabel: 'Ngôn ngữ',
  },
} as const;

export const localeNames: Record<Locale, string> = {
  en: 'English',
  vi: 'Tiếng Việt',
};

export function useTranslations(locale: Locale) {
  return ui[locale];
}

export function localePath(locale: Locale, path = ''): string {
  const clean = path.replace(/^\/+/, '');
  if (locale === 'vi') {
    return clean ? `/${clean}` : '/';
  }
  return clean ? `/${locale}/${clean}` : `/${locale}/`;
}

export function switchLocalePath(pathname: string, target: Locale): string {
  const stripped = pathname.replace(/^\/en(?=\/|$)/, '');
  const rest = stripped.startsWith('/') ? stripped : `/${stripped}`;
  if (target === 'vi') {
    return rest === '' ? '/' : rest;
  }
  return rest === '/' ? '/en/' : `/en${rest}`;
}
