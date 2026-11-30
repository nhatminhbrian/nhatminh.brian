'use client';

import Image from 'next/image';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from '@/components/i18n/LanguageProvider';
import { pickLang } from '@/i18n/pick';
import type { ResolvedMedia } from '@/data/types';
import type { Mode } from '@/lib/exhibition';
import { Lightbox } from './Lightbox';
import { samplePalette, useRoom } from './AlbumRoom';

type Plate = ResolvedMedia;
type Pal = [string, string];
const mono = 'font-[ui-monospace,SFMono-Regular,Menlo,monospace] uppercase';

const rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const hueOf = (hex: string) => {
  const [r, g, b] = rgb(hex).map((v) => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  if (mx - mn < 0.06) return -1; // neutral
  let h = mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4;
  h = (h * 60 + 360) % 360;
  return h;
};
const avg = (hs: string[]) => {
  const s = hs.map(rgb).reduce((a, c) => [a[0] + c[0], a[1] + c[1], a[2] + c[2]], [0, 0, 0]);
  return `#${s.map((v) => Math.round(v / hs.length).toString(16).padStart(2, '0')).join('')}`;
};

/** Album palette engine: per-photo palettes, 5-swatch Color DNA, and per-frame room tint while scrolling. */
function usePalettes(photos: Plate[]) {
  const { setFrame, setDna } = useRoom();
  const [pals, setPals] = useState<(Pal | null)[]>([]);
  useEffect(() => {
    let live = true;
    Promise.all(photos.map((p) => samplePalette(p.src))).then((r) => { if (live) setPals(r); });
    return () => { live = false; };
  }, [photos]);

  // Color DNA: 12 hue bins (+ neutral), the 5 most populated become swatches
  const { swatches, binOf } = useMemo(() => {
    const bins = new Map<number, string[]>();
    const binOf: number[] = [];
    pals.forEach((p, i) => {
      if (!p) { binOf[i] = -2; return; }
      const h = hueOf(p[0]);
      const b = h < 0 ? 99 : Math.floor(h / 30);
      binOf[i] = b;
      bins.set(b, [...(bins.get(b) ?? []), p[0]]);
    });
    const top = [...bins.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 5);
    return { swatches: top.map(([b, hs]) => ({ bin: b, hex: avg(hs), n: hs.length })), binOf };
  }, [pals]);

  useEffect(() => { setDna(swatches.map((s) => s.hex)); }, [swatches, setDna]);
  useEffect(() => () => { setFrame(null); setDna([]); }, [setFrame, setDna]);
  return { pals, swatches, binOf };
}

/** Header pill: 5 signature swatches; clicking one highlights frames sharing that hue. */
export function ColorDNA() {
  const { dna, hue, setHue } = useRoom();
  const { locale } = useLocale();
  if (!dna.length) return null;
  return (
    <div className="lg inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 py-1">
      <span className={`${mono} px-2 text-[10.5px] tracking-[0.12em] text-ice-100/60`}>{pickLang({ vi: 'DNA màu', en: 'Color DNA', ko: '컬러 DNA' }, locale)}</span>
      {dna.map((hex, i) => (
        <button
          key={hex + i}
          type="button"
          aria-pressed={hue === i}
          title={hex.toUpperCase()}
          onClick={() => setHue(hue === i ? null : i)}
          className={`group relative grid h-11 min-w-11 place-items-center rounded-full transition-transform md:h-8 md:min-w-8 ${hue === i ? 'scale-110' : 'hover:scale-105'}`}
        >
          <span className={`h-5 w-5 rounded-full ring-1 transition-[box-shadow] ${hue === i ? 'ring-2 ring-white shadow-[0_0_14px_currentColor]' : 'ring-white/30'}`} style={{ background: hex, color: hex }} />
          <span className={`${mono} pointer-events-none absolute -bottom-6 left-1/2 hidden -translate-x-1/2 whitespace-nowrap text-[10px] text-ice-100/70 md:group-hover:block`}>{hex.toUpperCase()}</span>
        </button>
      ))}
    </div>
  );
}

type Props = { photos: Plate[]; label: string; gear?: string; mode: Mode; quote?: string; location?: string; dossier?: React.ReactNode };

export function Exhibition({ photos, label, gear, mode, quote, location, dossier }: Props) {
  const { locale } = useLocale();
  const { setFrame, hue, dna } = useRoom();
  const { pals, swatches, binOf } = usePalettes(photos);
  const [index, setIndexState] = useState<number | null>(null);
  const [loupe, setLoupe] = useState(false);
  const [current, setCurrent] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  // ?photo= deep link
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('photo');
    if (!q) return;
    const n = Number(q);
    const i = Number.isInteger(n) && n >= 1 && n <= photos.length ? n - 1 : photos.findIndex((p) => p.id === q);
    if (i >= 0) { const r = requestAnimationFrame(() => setIndexState(i)); return () => cancelAnimationFrame(r); }
  }, [photos]);
  const setIndex = useCallback((i: number | null) => {
    setIndexState(i);
    const url = new URL(window.location.href);
    if (i === null) url.searchParams.delete('photo'); else url.searchParams.set('photo', String(i + 1));
    window.history.replaceState(window.history.state, '', url);
  }, []);

  // per-frame ambient: the photo crossing the viewport centre tints the room
  useEffect(() => {
    const obs = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) setCurrent(Number((e.target as HTMLElement).dataset.i));
    }, { rootMargin: '-45% 0px -45% 0px' });
    refs.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, [photos.length, mode]);
  useEffect(() => { const p = pals[current]; if (p) setFrame(p); }, [current, pals, setFrame]);

  const activeBin = hue !== null && dna.length ? swatches[hue]?.bin : null;
  const dim = (i: number) => (activeBin == null ? '' : binOf[i] === activeBin ? 'dna-hit' : 'opacity-35');
  const total = String(photos.length).padStart(2, '0');
  const num = (i: number) => String(i + 1).padStart(2, '0');
  const caption = (p: Plate) => (locale !== 'vi' && p.loc?.[locale]?.caption) || p.caption || '';

  // Zero-crop: every plate keeps its native aspect ratio; a 1px hairline keeps dark edges off the dark room.
  const img = (i: number, sizes: string) => {
    const p = photos[i];
    return (
      <button
        type="button"
        onClick={() => setIndex(i)}
        onPointerMove={loupe ? (e) => moveLoupe(e, p.src) : undefined}
        onPointerLeave={loupe ? hideLoupe : undefined}
        className={`relative block w-full overflow-hidden bg-night-900 outline outline-1 -outline-offset-1 outline-white/10 ${loupe ? 'cursor-none' : 'cursor-zoom-in'}`}
        style={{ aspectRatio: `${p.width} / ${p.height}` }}
        aria-label={`Open frame ${i + 1} of ${photos.length}`}
      >
        <Image src={p.src} alt={p.alt} fill sizes={sizes} placeholder={p.blur ? 'blur' : 'empty'} blurDataURL={p.blur || undefined} className="object-contain" />
      </button>
    );
  };

  // loupe magnifier (light-table): one composited lens moved by transform
  const lensRef = useRef<HTMLDivElement>(null);
  const moveLoupe = (e: React.PointerEvent<HTMLElement>, src: string) => {
    const el = lensRef.current;
    if (!el || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top, z = 2.5;
    el.style.opacity = '1';
    el.style.transform = `translate3d(${e.clientX - 90}px, ${e.clientY - 90}px, 0)`;
    el.style.backgroundImage = `url("${src}")`;
    el.style.backgroundSize = `${r.width * z}px ${r.height * z}px`;
    el.style.backgroundPosition = `${-(x * z - 90)}px ${-(y * z - 90)}px`;
  };
  const hideLoupe = () => { if (lensRef.current) lensRef.current.style.opacity = '0'; };

  const reg = (i: number) => (el: HTMLElement | null) => { refs.current[i] = el; };

  let body: React.ReactNode;
  if (mode === 'light-table') {
    body = (
      <div className="light-table rounded-[28px] p-3 md:p-6">
        <p className={`${mono} mb-4 px-1 text-[11px] tracking-[0.14em] text-ice-100/70`}>[ + ] 35MM // {total} frames</p>
        <div className="columns-2 gap-3 md:columns-3 md:gap-5 xl:columns-4">
          {photos.map((p, i) => (
            <figure key={p.id} ref={reg(i)} data-i={i} className={`filmframe mb-3 break-inside-avoid transition-opacity duration-500 md:mb-5 ${dim(i)}`}>
              {img(i, "(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 50vw")}
              <figcaption className={`${mono} mt-1.5 flex justify-between gap-3 text-[10px] tracking-[0.12em] text-ice-100/55`}>
                <span className="shrink-0 tabular-nums">{num(i)} / {total}</span>
                {caption(p) && <span className="truncate normal-case tracking-normal">{caption(p)}</span>}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    );
  } else if (mode === 'cinema-widescreen') {
    body = (
      <div className="grid gap-20 md:gap-32">
        {photos.map((p, i) => (
          <figure key={p.id} ref={reg(i)} data-i={i} className={`transition-opacity duration-500 ${dim(i)}`}>
            <div className={`cinema-plate mx-auto overflow-hidden rounded-[6px] ${p.width < p.height ? 'max-w-[min(100%,62vh)]' : ''}`}>{img(i, "100vw")}</div>
            <figcaption className="mt-5 grid items-baseline gap-3 md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-8">
              <span className="font-[family-name:var(--font-serif-italic)] text-[clamp(2.5rem,6vw,5rem)] italic leading-none text-ice-100/90">{num(i)}</span>
              <span className="font-[family-name:var(--font-serif-italic)] text-xl italic text-ice-300">{caption(p)}</span>
              <span className={`${mono} text-[11px] tabular-nums tracking-[0.14em] text-ice-100/55`}>TC 00:0{Math.floor(i / 6)}:{String((i * 7) % 60).padStart(2, '0')}:{String((i * 13) % 24).padStart(2, '0')}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    );
  } else if (mode === 'editorial-lookbook') {
    const pairs: number[][] = [];
    for (let i = 0; i < photos.length; i += 2) pairs.push(photos[i + 1] ? [i, i + 1] : [i]);
    body = (
      <div className="grid gap-16 md:gap-28">
        {pairs.map((pr, k) => (
          <div key={k} className={`grid items-end gap-5 md:gap-10 ${pr.length === 2 ? (k % 2 ? 'md:grid-cols-[5fr_7fr]' : 'md:grid-cols-[7fr_5fr]') : 'md:mx-auto md:w-[70%]'}`}>
            {pr.map((i, j) => (
              <figure key={photos[i].id} ref={reg(i)} data-i={i} className={`lookbook-mat transition-opacity duration-500 ${dim(i)} ${j === 1 ? 'md:mb-20' : ''}`}>
                {img(i, "(min-width: 768px) 50vw, 100vw")}
                <figcaption className="flex items-baseline justify-between gap-4 pt-3">
                  <span className="font-[family-name:var(--font-serif-italic)] text-lg italic text-ice-300">{caption(photos[i]) || `No. ${num(i)}`}</span>
                  <span className={`${mono} text-[10.5px] tracking-[0.12em] text-ice-100/50`}>{num(i)} / {total}</span>
                </figcaption>
              </figure>
            ))}
            {k === 0 && quote && (
              <blockquote className="md:col-span-2 md:-mt-10 md:px-[12%]">
                <p className="font-[family-name:var(--font-serif-italic)] text-[clamp(1.8rem,4vw,3.4rem)] italic leading-[1.08] text-ice-100 [text-wrap:balance]">&ldquo;{quote}&rdquo;</p>
              </blockquote>
            )}
          </div>
        ))}
      </div>
    );
  } else if (mode === 'museum-monograph') {
    body = (
      <div className="mx-auto grid max-w-[60rem] gap-16 md:gap-24">
        {photos.map((p, i) => (
          <figure key={p.id} ref={reg(i)} data-i={i} className={`museum-plate transition-opacity duration-500 ${dim(i)}`}>
            <div className="border border-white/15 p-3 md:p-6"><div className={p.width < p.height ? 'mx-auto max-w-[min(100%,58vh)]' : ''}>{img(i, "(min-width: 1024px) 56rem, 100vw")}</div></div>
            <figcaption className="mt-4 grid gap-2 border-t border-white/10 pt-3 md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-6">
              <span className={`${mono} text-[11px] tracking-[0.14em] text-ice-100`}>Plate {num(i)} / {total}</span>
              <span className="text-[14px] text-ice-300">{caption(p)}</span>
              {location && <span className={`${mono} text-[10.5px] tracking-[0.12em] text-ice-100/50`}>{location}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
    );
  } else {
    // split-narrative: sticky glass dossier on the left, scrolling sequence on the right
    body = (
      <div className="grid gap-8 md:grid-cols-12 md:gap-10">
        <aside className="md:col-span-4">
          <div className="lg rounded-[24px] p-6 md:sticky md:top-24">
            <p className={`${mono} text-[11px] tracking-[0.14em] text-ice-100/60`}>{num(current)} / {total}</p>
            <p className="mt-3 font-display text-2xl leading-snug text-ice-100">{caption(photos[current]) || label}</p>
            <div className="mt-6 h-px overflow-hidden bg-white/10"><span className="block h-px origin-left bg-[#38BDF8] transition-transform duration-500" style={{ transform: `scaleX(${(current + 1) / photos.length})` }} /></div>
            {dossier && <div className="mt-6 text-[15px] leading-relaxed text-ice-300">{dossier}</div>}
          </div>
        </aside>
        <div className="grid gap-6 md:col-span-8 md:gap-10">
          {photos.map((p, i) => (
            <figure key={p.id} ref={reg(i)} data-i={i} className={`lg overflow-hidden rounded-[22px] p-2 transition-opacity duration-500 md:p-3 ${dim(i)}`}>
              <div className="overflow-hidden rounded-[14px]">{img(i, "(min-width: 768px) 60vw, 100vw")}</div>
              <figcaption className="flex items-baseline justify-between gap-4 px-2 pt-3"><span className={`${mono} shrink-0 text-[10.5px] tabular-nums tracking-[0.12em] text-ice-100/60`}>{num(i)} / {total}</span>{caption(p) && <span className="truncate text-[14px] text-ice-300">{caption(p)}</span>}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    );
  }

  if (!photos.length) return null;
  return (
    <>
      <div className="mb-5 hidden items-center justify-end gap-2 md:flex">
        <span className={`${mono} mr-auto text-[11px] tracking-[0.14em] text-ice-100/55`}>{pickLang({ vi: 'Ảnh giữ nguyên tỉ lệ gốc, không cắt', en: 'Native aspect ratios, uncropped', ko: '원본 비율 그대로, 크롭 없음' }, locale)}</span>
        <button type="button" aria-pressed={loupe} onClick={() => { setLoupe((v) => !v); hideLoupe(); }} className={`${mono} inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-[11px] tracking-[0.12em] transition-colors ${loupe ? 'border-[#38BDF8] text-[#7dd3fc]' : 'border-white/15 text-ice-100/80 hover:border-white/40'}`}>
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" strokeLinecap="round" /></svg>
          {pickLang({ vi: 'Kính lúp 2.5x', en: 'Loupe 2.5x', ko: '루페 2.5x' }, locale)} {loupe ? 'ON' : 'OFF'}
        </button>
      </div>
      {body}
      <div ref={lensRef} aria-hidden className="loupe-lens" />
      <Lightbox photos={photos} index={index} onIndex={setIndex} onClose={() => setIndex(null)} label={label} gear={gear} />
    </>
  );
}
