'use client';

import { useLocale } from '@/components/i18n/LanguageProvider';

const LABEL = { vi: 'In / Lưu PDF A4', en: 'Print / Save A4 PDF', ko: '인쇄 / A4 PDF 저장' } as const;

export function PrintButton() {
  const { locale } = useLocale();
  return (
    <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ice-100 px-5 ui-label text-[0.6875rem] text-night-950 transition-colors hover:bg-white">
      {LABEL[locale]} <span aria-hidden>↓</span>
    </button>
  );
}
