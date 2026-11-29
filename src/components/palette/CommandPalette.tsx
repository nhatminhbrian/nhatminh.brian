'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocale } from '@/components/i18n/LanguageProvider';
import { pickLang, type Localized } from '@/i18n/pick';

export type PaletteEntry = { group: 'pages' | 'portfolios' | 'achievements' | 'gallery' | 'links' | 'actions'; label: Localized; hint?: string; href?: string; external?: boolean };
type Item = Omit<PaletteEntry, 'label'> & { label: string; run: () => void; text: string };

export const OPEN_PALETTE = 'brian:palette';

const UI = {
  vi: { ph: 'Tìm trang, portfolio, thành tích, thư mục ảnh…', empty: 'Không tìm thấy', copied: 'Đã sao chép email', pages: 'Trang', portfolios: 'Portfolio', achievements: 'Thành tích', gallery: 'Thư viện ảnh', links: 'Liên kết nhanh', actions: 'Thao tác', copy: 'Sao chép email', lang: 'Đổi ngôn ngữ', home: 'Trang chủ', cv: 'CV (bản in A4)' },
  en: { ph: 'Search pages, portfolios, achievements, folders…', empty: 'No results', copied: 'Email copied', pages: 'Pages', portfolios: 'Portfolios', achievements: 'Achievements', gallery: 'Gallery', links: 'Quick links', actions: 'Actions', copy: 'Copy email', lang: 'Switch language', home: 'Home', cv: 'CV (A4 print)' },
  ko: { ph: '페이지, 포트폴리오, 성과, 폴더 검색…', empty: '결과 없음', copied: '이메일이 복사되었습니다', pages: '페이지', portfolios: '포트폴리오', achievements: '성과', gallery: '갤러리', links: '빠른 링크', actions: '작업', copy: '이메일 복사', lang: '언어 변경', home: '홈', cv: 'CV (A4 인쇄)' },
} as const;

/** element to refocus when the palette closes (module scope: one palette per page) */
let restoreEl: HTMLElement | null = null;

const strip = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

/** Global Cmd/Ctrl+K palette. Opened by the shortcut or by the header pill (OPEN_PALETTE event). */
export function CommandPalette({ entries, email }: { entries: PaletteEntry[]; email: string }) {
  const router = useRouter();
  const { locale, setLocale } = useLocale();
  const ui = UI[locale];
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const [toast, setToast] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    restoreEl?.focus?.();
  }, []);
  const show = useCallback(() => {
    restoreEl = document.activeElement as HTMLElement | null;
    setQ('');
    setSel(0);
    setOpen(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) close();
        else show();
      }
    };
    const onOpen = () => show();
    window.addEventListener('keydown', onKey);
    window.addEventListener(OPEN_PALETTE, onOpen);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener(OPEN_PALETTE, onOpen); };
  }, [open, show, close]);

  useEffect(() => {
    if (!open) return;
    const r = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(r);
  }, [open]);

  const items: Item[] = useMemo(() => {
    const go = (href: string) => () => { close(); router.push(href); };
    const pages: PaletteEntry[] = [
      { group: 'pages', label: ui.home, href: '/' },
      { group: 'pages', label: { vi: 'Thư viện ảnh', en: 'Gallery', ko: '갤러리' }, href: '/gallery' },
      { group: 'pages', label: { vi: 'Portfolio', en: 'Portfolios', ko: '포트폴리오' }, href: '/portfolios' },
      { group: 'pages', label: { vi: 'Thành tích', en: 'Achievements', ko: '성과' }, href: '/achievements' },
      { group: 'pages', label: { vi: 'Ấn phẩm & Nghiên cứu', en: 'Publications & Research', ko: '출판 및 연구' }, href: '/essays' },
      { group: 'pages', label: { vi: 'Hợp tác', en: 'Collaborate', ko: '협업' }, href: '/collaborate' },
      { group: 'pages', label: ui.cv, href: '/cv' },
    ];
    const nav: Item[] = [...pages, ...entries].map((e) => {
      const label = pickLang(e.label, locale);
      const run = e.external ? () => { close(); window.open(e.href!, '_blank', 'noopener,noreferrer'); } : go(e.href!);
      return { ...e, label, text: `${label} ${e.hint ?? ''} ${pickLang(e.label, 'vi')}`, run };
    });
    const actions: Item[] = [
      {
        group: 'actions',
        label: `${ui.copy} - ${email}`,
        text: `${ui.copy} ${email} email`,
        run: () => {
          navigator.clipboard?.writeText(email).then(() => { setToast(ui.copied); window.setTimeout(() => setToast(''), 1800); }).catch(() => {});
          close();
        },
      },
      ...(['vi', 'en', 'ko'] as const).map((l) => ({
        group: 'actions' as const,
        label: `${ui.lang}: ${l === 'vi' ? 'Tiếng Việt' : l === 'en' ? 'English' : '한국어'}`,
        hint: l.toUpperCase(),
        text: `${ui.lang} language ngon ngu ${l}`,
        run: () => { setLocale(l); close(); },
      })),
    ];
    return [...nav, ...actions];
  }, [entries, email, locale, ui, router, close, setLocale]);

  const results = useMemo(() => {
    const n = strip(q.trim());
    if (!n) return items.filter((i) => i.group !== 'gallery').slice(0, 30);
    const words = n.split(/\s+/);
    return items.filter((i) => words.every((w) => strip(i.text).includes(w))).slice(0, 40);
  }, [items, q]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(results.length - 1, s + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); results[sel]?.run(); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
  };

  useEffect(() => {
    document.getElementById(`pal-${sel}`)?.scrollIntoView({ block: 'nearest' });
  }, [sel]);

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[90] grid items-start justify-items-center bg-black/40 px-4 pt-[12vh]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Command palette"
              className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/[0.08] bg-[#070D14]/85 shadow-2xl shadow-black/60 backdrop-blur-2xl"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center gap-3 border-b border-white/[0.06] px-4">
                <span aria-hidden className="text-steel-400">⌘</span>
                <input
                  ref={inputRef}
                  value={q}
                  onChange={(e) => { setQ(e.target.value); setSel(0); }}
                  onKeyDown={onKeyDown}
                  placeholder={ui.ph}
                  aria-label={ui.ph}
                  role="combobox"
                  aria-expanded="true"
                  aria-controls="palette-list"
                  aria-activedescendant={results[sel] ? `pal-${sel}` : undefined}
                  className="h-14 w-full bg-transparent text-base text-ice-100 placeholder:text-steel-400 focus:outline-none"
                />
                <kbd className="hidden rounded border border-white/10 px-1.5 py-0.5 ui-label text-[0.5625rem] text-steel-400 sm:block">ESC</kbd>
              </div>
              <ul id="palette-list" role="listbox" className="max-h-[56vh] overflow-y-auto overscroll-contain p-2">
                {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-steel-400">{ui.empty}</li>}
                {results.map((r, i) => (
                  <li key={`${r.group}-${i}`} role="presentation">
                    {(i === 0 || results[i - 1].group !== r.group) && (
                      <p className="px-3 pb-1 pt-3 ui-label text-[0.5625rem] text-steel-400">{ui[r.group]}</p>
                    )}
                    <button
                      id={`pal-${i}`}
                      role="option"
                      aria-selected={i === sel}
                      type="button"
                      onMouseMove={() => setSel(i)}
                      onClick={() => r.run()}
                      className="flex min-h-11 w-full items-center justify-between gap-4 rounded-lg px-3 text-left text-sm text-ice-300 aria-selected:bg-white/[0.06] aria-selected:text-ice-100"
                    >
                      <span className="min-w-0 truncate">{r.label}</span>
                      {r.hint && <span className="shrink-0 ui-label text-[0.5625rem] text-steel-400">{r.hint}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-8 z-[95] flex justify-center">
        {toast && <p className="rounded-full border border-white/[0.08] bg-[#070D14]/90 px-4 py-2 ui-label text-[0.625rem] text-ice-100">{toast}</p>}
      </div>
    </>
  );
}

/** Header pill that opens the palette. */
export function PaletteTrigger({ className = '' }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE))}
      aria-label="Open command palette"
      className={`min-h-9 items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 ui-label text-[0.625rem] text-steel-300 transition-colors hover:text-ice-100 ${className}`}
    >
      <span aria-hidden>⌘</span>K
    </button>
  );
}
