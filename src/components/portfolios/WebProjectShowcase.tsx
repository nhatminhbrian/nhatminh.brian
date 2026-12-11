'use client';

import Image from 'next/image';
import type { CSSProperties } from 'react';
import { L, useLocale } from '@/components/i18n/LanguageProvider';
import type { WebProject } from '@/data/webProjects';

const UI = {
  label: { vi: 'Sản phẩm số', en: 'Digital product', ko: '디지털 프로덕트' },
  open: { vi: 'Mở website', en: 'Open the website', ko: '웹사이트 열기' },
  room: { vi: 'Vào Phòng 1', en: 'Enter Room 1', ko: '1관 입장' },
  newTab: { vi: '(mở tab mới)', en: '(opens in a new tab)', ko: '(새 탭에서 열림)' },
  course: { vi: 'Bối cảnh', en: 'Context', ko: '배경' },
  role: { vi: 'Vai trò', en: 'Role', ko: '역할' },
  year: { vi: 'Năm', en: 'Year', ko: '연도' },
  rooms: { vi: 'Lộ trình tham quan', en: 'Visitor route', ko: '관람 동선' },
};

function Browser({ url, shot, alt, priority, sizes }: { url: string; shot: WebProject['shots'][number]; alt: string; priority?: boolean; sizes: string }) {
  return (
    <figure className="overflow-hidden rounded-[18px] border border-[color:var(--gold)]/20 bg-black/40 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1">
      <div aria-hidden className="flex h-8 items-center gap-1.5 border-b border-white/[0.06] bg-white/[0.03] px-3">
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="ml-3 truncate rounded-full bg-white/[0.05] px-3 py-0.5 text-[11px] text-[color:var(--ink)]/55">{url.replace('https://', '')}</span>
      </div>
      <Image src={shot.src} alt={alt} width={shot.w} height={shot.h} sizes={sizes} priority={priority} className="block h-auto w-full" />
    </figure>
  );
}

export function WebProjectShowcase({ project: p, index }: { project: WebProject; index: number }) {
  const { locale } = useLocale();
  const pick = (t: { vi: string; en: string; ko: string }) => t[locale] || t.vi;
  const tone = { '--bg': p.tone.bg, '--gold': p.tone.gold, '--ink': p.tone.ink } as CSSProperties;
  const [hero, ...rest] = p.shots;

  return (
    <article
      aria-labelledby={`wp-${p.slug}`}
      style={tone}
      className="relative overflow-hidden rounded-[28px] border border-[color:var(--gold)]/15 bg-[color:var(--bg)] p-6 text-[color:var(--ink)] md:rounded-[32px] md:p-10 lg:p-12"
    >
      {/* the product's own warm stage light, kept behind the copy and away from the text column */}
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[42rem] w-[42rem] rounded-full bg-[radial-gradient(circle,rgba(150,30,20,0.35),transparent_62%)]" />

      <div className="relative grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="ui-label text-[0.6875rem] tabular-nums text-[color:var(--gold)]">
            {String(index + 1).padStart(2, '0')} · <L t={UI.label} /> · {p.year}
          </p>
          <h3 id={`wp-${p.slug}`} className="mt-4 font-display text-[clamp(2.75rem,5.5vw,4.75rem)] leading-[0.95] tracking-[-0.02em] [text-wrap:balance]">
            {p.title}
          </h3>
          <p className="mt-3 font-display text-xl italic text-[color:var(--gold)]"><L t={p.kicker} /></p>
          <p className="mt-6 max-w-[46ch] text-[1.02rem] leading-relaxed text-[color:var(--ink)]/80"><L t={p.lede} /></p>

          <dl className="mt-7 grid gap-x-6 gap-y-3 border-t border-white/[0.08] pt-5 text-[0.9rem] sm:grid-cols-[auto_1fr]">
            <dt className="ui-label text-[0.625rem] text-[color:var(--ink)]/50"><L t={UI.course} /></dt>
            <dd className="text-[color:var(--ink)]/85"><L t={p.context} /></dd>
            <dt className="ui-label text-[0.625rem] text-[color:var(--ink)]/50"><L t={UI.role} /></dt>
            <dd className="text-[color:var(--ink)]/85"><L t={p.role} /></dd>
          </dl>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[color:var(--gold)] px-5 text-[0.9rem] font-medium text-[color:var(--bg)] transition-[filter,transform] duration-300 hover:brightness-110 active:scale-[0.98]"
            >
              <L t={UI.open} /> <span aria-hidden>↗</span>
              <span className="sr-only"><L t={UI.newTab} /></span>
            </a>
            <a
              href={`${p.url}/phong-1`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-5 text-[0.9rem] text-[color:var(--ink)] transition-colors duration-300 hover:border-[color:var(--gold)]/60"
            >
              <L t={UI.room} /> <span aria-hidden>→</span>
              <span className="sr-only"><L t={UI.newTab} /></span>
            </a>
          </div>
        </div>

        <a href={p.url} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden className="group block lg:col-span-7">
          <Browser url={p.url} shot={hero} alt={pick(hero.alt)} priority sizes="(min-width: 1024px) 56vw, 100vw" />
        </a>
      </div>

      {rest.length > 0 && (
        <div className="no-scrollbar relative -mx-6 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-px-6 px-6 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0">
          {rest.map((s, i) => (
            <a key={s.src} href={`${p.url}/phong-${i + 1}`} target="_blank" rel="noopener noreferrer" className="group block w-[84%] shrink-0 snap-start sm:w-auto">
              <Browser url={`${p.url}/phong-${i + 1}`} shot={s} alt={pick(s.alt)} sizes="(min-width: 640px) 45vw, 100vw" />
              <span className="sr-only">{pick(UI.newTab)}</span>
            </a>
          ))}
        </div>
      )}

      <div className="relative mt-10 border-t border-white/[0.08] pt-6">
        <p className="ui-label text-[0.625rem] text-[color:var(--ink)]/50"><L t={UI.rooms} /></p>
        <ol className="mt-4 grid gap-px overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-5">
          {p.rooms.map((r) => (
            <li key={r.no} className="bg-[color:var(--bg)] p-4 sm:p-5">
              <span className="font-display text-2xl tabular-nums text-[color:var(--gold)]">{r.no}</span>
              <p className="mt-2 text-[0.95rem] font-medium leading-snug"><L t={r.name} /></p>
              <p className="mt-1.5 text-[0.85rem] leading-relaxed text-[color:var(--ink)]/65"><L t={r.note} /></p>
            </li>
          ))}
        </ol>
      </div>
    </article>
  );
}
