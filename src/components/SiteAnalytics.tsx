'use client';

import { Analytics } from '@vercel/analytics/next';

/** Thống kê lượt xem (Vercel Web Analytics, không dùng cookie). Bỏ qua trang quản trị /studio. */
export function SiteAnalytics() {
  return <Analytics beforeSend={(e) => (new URL(e.url).pathname.startsWith('/studio') ? null : e)} />;
}
