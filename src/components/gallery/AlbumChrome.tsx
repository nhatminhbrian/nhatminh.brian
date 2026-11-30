'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useLocale } from '@/components/i18n/LanguageProvider';
import { pickLang } from '@/i18n/pick';
import type { ResolvedMedia } from '@/data/types';
import { Lightbox } from './Lightbox';
import { useAlbumTone, useRoom } from './AlbumRoom';
import Link from 'next/link';
import { ACTIVE_KEY, FROM_KEY, closeCassette } from './cassette';

const BACK = { vi: 'Đóng cuộn băng', en: 'Back to shelf', ko: '선반으로 돌아가기' };

/** Back to the shelf: history.back() when we came from it (keeps the tape position), Escape too. */
export function BackToShelf({ slug }: { slug: string }) {
  const router = useRouter();
  const { locale } = useLocale();
  const close = useCallback(() => {
    try { sessionStorage.setItem(ACTIVE_KEY, slug); } catch {}
    let fromShelf = false;
    try { fromShelf = sessionStorage.getItem(FROM_KEY) === window.location.pathname; } catch {}
    closeCassette(() => {
      try { sessionStorage.removeItem(FROM_KEY); } catch {}
      if (fromShelf) router.back();
      else router.push('/gallery');
    });
  }, [router, slug]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || new URLSearchParams(window.location.search).has('photo')) return;
      close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  return (
    <button type="button" onClick={close} className="lg inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[11px] uppercase tracking-[0.12em] text-ice-100 transition-colors hover:text-white">
      <span aria-hidden>←</span> {pickLang(BACK, locale)}
    </button>
  );
}

/** Neutral darkroom toggle: dims the coloured room to #131417 so colour can be judged without hue bias. */
export function NeutralToggle() {
  const { neutral, setNeutral } = useRoom();
  const { locale } = useLocale();
  return (
    <button
      type="button"
      aria-pressed={neutral}
      onClick={() => setNeutral(!neutral)}
      title={pickLang({ vi: 'Phòng tối trung tính - xem màu chuẩn', en: 'Neutral darkroom - judge colour without hue bias', ko: '뉴트럴 암실 - 색상 왜곡 없이 보기' }, locale)}
      className={`lg inline-flex min-h-11 items-center gap-2 rounded-full px-3.5 font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[11px] uppercase tracking-[0.1em] transition-colors md:min-h-9 ${neutral ? 'text-white ring-1 ring-white/50' : 'text-ice-100/80 hover:text-white'}`}
    >
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.3" /><path d="M8 1.5a6.5 6.5 0 0 1 0 13z" fill="currentColor" /></svg>
      {pickLang({ vi: 'Trung tính', en: 'Neutral', ko: '뉴트럴' }, locale)}
    </button>
  );
}

/** Live swatch of the room's extracted dominant colour. */
export function ToneSwatch() {
  const [a, b] = useAlbumTone();
  return (
    <span className="lg inline-flex min-h-9 items-center gap-2 rounded-full px-3 font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[11px] uppercase tracking-[0.1em] text-ice-100/85">
      <span aria-hidden className="h-3 w-3 rounded-full ring-1 ring-white/30" style={{ background: a }} />
      <span aria-hidden className="-ml-3 h-3 w-3 rounded-full ring-1 ring-white/30" style={{ background: b }} />
      TONE {a.toUpperCase()}
    </span>
  );
}

type Plate = ResolvedMedia;

/** Editorial rhythm after the lead plate: pair (7/5), wide, pair (5/7), wide ... */
function layout(n: number) {
  const rows: number[][] = [];
  let i = 1, k = 0;
  while (i < n) {
    const pattern = k % 4;
    if (pattern === 1 || pattern === 3 || i === n - 1) { rows.push([i]); i += 1; }
    else { rows.push([i, i + 1]); i += 2; }
    k++;
  }
  return rows;
}

/** Curated plate sequence with captions + EXIF mats; click opens the lightbox (?photo= deep link). */
export function PlateSequence({ photos, label, gear }: { photos: Plate[]; label: string; gear?: string }) {
  const { locale } = useLocale();
  const [index, setIndexState] = useState<number | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('photo');
    if (!q) return;
    const n = Number(q);
    const i = Number.isInteger(n) && n >= 1 && n <= photos.length ? n - 1 : photos.findIndex((p) => p.id === q);
    if (i >= 0) {
      const r = requestAnimationFrame(() => setIndexState(i));
      return () => cancelAnimationFrame(r);
    }
  }, [photos]);

  const setIndex = useCallback((i: number | null) => {
    setIndexState(i);
    const url = new URL(window.location.href);
    if (i === null) url.searchParams.delete('photo');
    else url.searchParams.set('photo', String(i + 1));
    window.history.replaceState(window.history.state, '', url);
  }, []);

  const total = String(photos.length).padStart(2, '0');
  const caption = (p: Plate) => (locale !== 'vi' && p.loc?.[locale]?.caption) || p.caption || '';
  const exif = (p: Plate) => (p.exif ?? gear ?? '').replace(/•/g, '·');

  const plate = (i: number, sizes: string, aspect?: string) => {
    const p = photos[i];
    return (
      <figure key={p.id} className="lg group overflow-hidden rounded-[22px] p-2 md:p-3">
        <button type="button" onClick={() => setIndex(i)} className="relative block w-full overflow-hidden rounded-[14px] bg-night-900" style={{ aspectRatio: aspect ?? `${p.width} / ${p.height}` }} aria-label={`Open plate ${i + 1} of ${photos.length}`}>
          <Image src={p.src} alt={p.alt} fill sizes={sizes} placeholder={p.blur ? 'blur' : 'empty'} blurDataURL={p.blur || undefined} className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]" />
        </button>
        <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-2 pb-1 pt-3">
          <span className="font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[11px] tabular-nums tracking-[0.12em] text-ice-100">{String(i + 1).padStart(2, '0')} / {total}</span>
          {caption(p) && <span className="min-w-0 flex-1 font-[family-name:var(--font-serif-italic)] text-[1.05rem] italic leading-snug text-ice-300">{caption(p)}</span>}
          <span className="font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[10.5px] uppercase tracking-[0.1em] text-steel-400">{exif(p)}</span>
        </figcaption>
      </figure>
    );
  };

  if (!photos.length) return null;
  return (
    <>
      <div className="grid gap-4 md:gap-6">
        {plate(0, '100vw', photos[0].width >= photos[0].height ? '16 / 9' : '4 / 3')}
        {layout(photos.length).map((row, k) =>
          row.length === 1 ? (
            <div key={k} className="mx-auto w-full md:w-[86%]">{plate(row[0], '(min-width: 768px) 86vw, 100vw')}</div>
          ) : (
            <div key={k} className={`grid items-start gap-4 md:gap-6 ${k % 4 === 0 ? 'md:grid-cols-[7fr_5fr]' : 'md:grid-cols-[5fr_7fr] md:pt-16'}`}>
              {row.filter((i) => i < photos.length).map((i) => plate(i, '(min-width: 768px) 55vw, 100vw'))}
            </div>
          ),
        )}
      </div>
      <Lightbox photos={photos} index={index} onIndex={setIndex} onClose={() => setIndex(null)} label={label} gear={gear} />
    </>
  );
}

export function NextTape({ href, title, year, cover }: { href: string; title: string; year: number; cover: ResolvedMedia }) {
  const { locale } = useLocale();
  return (
    <Link href={href} className="lg group flex items-center gap-5 rounded-3xl p-4">
      <span className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl">
        <Image src={cover.src} alt="" fill sizes="128px" className="object-cover" />
      </span>
      <span className="min-w-0">
        <span className="font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[11px] uppercase tracking-[0.12em] text-steel-400">{pickLang({ vi: 'Cuộn băng tiếp theo', en: 'Next tape', ko: '다음 테이프' }, locale)} · {year}</span>
        <span className="mt-1 block truncate font-display text-3xl text-ice-100 md:text-5xl">{title} →</span>
      </span>
    </Link>
  );
}
