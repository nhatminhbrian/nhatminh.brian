'use client';

import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useRef, useState } from 'react';
import { useLocale } from '@/components/i18n/LanguageProvider';
import { pickLang, type Localized } from '@/i18n/pick';
import type { ResolvedMedia } from '@/data/types';

export type PubRow = {
  slug: string;
  type: 'editorial' | 'research';
  title: Localized;
  subtitle?: Localized;
  excerpt?: Localized;
  publication?: string;
  date: string;
  readingTime?: number;
  cover?: ResolvedMedia;
};

type Filter = 'all' | 'editorial' | 'research';

const UI = {
  all: { vi: 'Tất cả', en: 'All', ko: '전체' },
  editorial: { vi: 'Tạp chí & Nhiếp ảnh', en: 'Editorial & Photo', ko: '매거진 & 사진' },
  research: { vi: 'Nghiên cứu Khoa học', en: 'Scientific Research', ko: '학술 연구' },
  empty: { vi: 'Chưa có ấn phẩm trong mục này.', en: 'Nothing in this category yet.', ko: '이 분류에는 아직 게시물이 없습니다.' },
  soon: { vi: 'Ấn phẩm đầu tiên sắp ra mắt.', en: 'The first publication is on its way.', ko: '첫 게시물이 곧 공개됩니다.' },
} satisfies Record<string, Localized>;

export function TypePill({ type }: { type: 'editorial' | 'research' }) {
  return (
    <span
      className={`inline-flex h-6 items-center rounded-full border px-2.5 font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[10px] tracking-[0.12em] ${
        type === 'research' ? 'border-[#38BDF8]/40 text-[#7dd3fc]' : 'border-white/15 text-ice-300'
      }`}
    >
      {type === 'research' ? 'RESEARCH PAPER' : 'EDITORIAL'}
    </span>
  );
}

export function PublicationIndex({ rows }: { rows: PubRow[] }) {
  const { locale } = useLocale();
  const reduce = useReducedMotion();
  const [filter, setFilter] = useState<Filter>('all');
  const [hover, setHover] = useState<string | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const t = (v: Localized) => pickLang(v, locale);

  const counts = { all: rows.length, editorial: rows.filter((r) => r.type === 'editorial').length, research: rows.filter((r) => r.type === 'research').length };
  const shown = filter === 'all' ? rows : rows.filter((r) => r.type === filter);
  const hovered = rows.find((r) => r.slug === hover && r.cover);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !card.current) return;
    card.current.style.transform = `translate3d(${e.clientX + 28}px, ${e.clientY - 120}px, 0)`;
  };

  if (rows.length === 0) return <p className="border-t border-white/[0.06] py-16 text-steel-400">{t(UI.soon)}</p>;

  return (
    <div onPointerMove={onMove}>
      <div role="tablist" aria-label="Filter" className="no-scrollbar -mx-[var(--gutter)] mb-6 flex gap-2 overflow-x-auto px-[var(--gutter)]">
        {(['all', 'editorial', 'research'] as const).map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] transition-colors md:min-h-10 ${
              filter === f ? 'border-ice-100 bg-ice-100 text-night-950' : 'border-white/10 text-ice-300 hover:border-white/25 hover:text-ice-100'
            }`}
          >
            {t(UI[f])}
            <span className={`tabular-nums text-[11px] ${filter === f ? 'text-night-950/60' : 'text-steel-400'}`}>{counts[f]}</span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="border-t border-white/[0.06] py-16 text-steel-400">{t(UI.empty)}</p>
      ) : (
        <ol className="border-t border-white/[0.06]">
          {shown.map((e, i) => (
            <li key={e.slug} className="border-b border-white/[0.06]">
              <Link
                href={`/essays/${e.slug}`}
                onPointerEnter={(ev) => ev.pointerType === 'mouse' && setHover(e.slug)}
                onPointerLeave={() => setHover(null)}
                className="group grid gap-3 py-9 md:grid-cols-12 md:gap-6 md:py-10"
              >
                <span className="ui-label text-[0.6875rem] tabular-nums text-steel-400 md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
                <span className="md:col-span-8">
                  <span className="display block text-[clamp(1.75rem,4vw,3.25rem)] text-ice-100 transition-transform duration-500 group-hover:translate-x-1 [text-wrap:balance]">{t(e.title)}</span>
                  {e.subtitle && <span className="mt-2 block font-[family-name:var(--font-serif-italic)] text-xl italic text-steel-300">{t(e.subtitle)}</span>}
                  {e.excerpt && <span className="prose-ice mt-4 line-clamp-3 block max-w-[60ch]">{t(e.excerpt)}</span>}
                </span>
                <span className="flex flex-wrap content-start items-center gap-x-3 gap-y-2 ui-label text-[0.6875rem] text-steel-400 md:col-span-3 md:grid md:justify-items-end md:text-right">
                  <TypePill type={e.type} />
                  {e.publication && <span>{e.publication}</span>}
                  <span>{e.date}{e.readingTime ? ` · ${e.readingTime} min` : ''}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}

      <div ref={card} aria-hidden className="pointer-events-none fixed left-0 top-0 z-40 hidden w-60 md:block" style={{ transform: 'translate3d(-999px,-999px,0)' }}>
        <AnimatePresence>
          {hovered?.cover && (
            <motion.div
              key={hovered.slug}
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.92, rotate: -3 }}
              animate={{ opacity: 1, scale: 1, rotate: -1.5 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/15 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.8)]"
            >
              <Image src={hovered.cover.src} alt="" fill sizes="240px" className="object-cover" placeholder={hovered.cover.blur ? 'blur' : 'empty'} blurDataURL={hovered.cover.blur || undefined} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
