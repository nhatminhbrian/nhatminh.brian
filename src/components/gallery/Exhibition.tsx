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
      <span className="px-2 font-sans text-[12.5px] text-ice-100/65">{pickLang({ vi: 'Bảng màu', en: 'Palette', ko: '팔레트' }, locale)}</span>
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
          <span className="pointer-events-none absolute -bottom-6 left-1/2 hidden -translate-x-1/2 whitespace-nowrap font-sans text-[11px] text-ice-100/70 md:group-hover:block">{hex.toUpperCase()}</span>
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

  // Zero-crop: every plate is the image itself at its intrinsic ratio (w-full h-auto), hugged by a 1px hairline.
  const img = (i: number, sizes: string) => {
    const p = photos[i];
    return (
      <button
        type="button"
        onClick={() => setIndex(i)}
        onPointerMove={loupe ? (e) => moveLoupe(e, p.src) : undefined}
        onPointerLeave={loupe ? hideLoupe : undefined}
        className={`block w-full outline outline-1 -outline-offset-1 outline-white/[0.12] ${loupe ? 'cursor-none' : 'cursor-zoom-in'}`}
        aria-label={`Open frame ${i + 1} of ${photos.length}`}
      >
        <Image src={p.src} alt={p.alt} width={p.width} height={p.height} sizes={sizes} placeholder={p.blur ? 'blur' : 'empty'} blurDataURL={p.blur || undefined} className="block h-auto w-full" />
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
  const head = (
    <div className="mb-5 flex items-center justify-between gap-3">
      <span className="font-sans text-[13px] text-ice-100/70">35mm · {photos.length} {pickLang({ vi: 'ảnh', en: photos.length === 1 ? 'photo' : 'photos', ko: '장' }, locale)}</span>
      <button type="button" aria-pressed={loupe} onClick={() => { setLoupe((v) => !v); hideLoupe(); }} className={`hidden min-h-10 items-center gap-2 rounded-full border px-4 font-sans text-[13px] transition-colors md:inline-flex ${loupe ? 'border-[#38BDF8] text-[#7dd3fc]' : 'border-white/15 text-ice-100/80 hover:border-white/40'}`}>
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" strokeLinecap="round" /></svg>
            {pickLang({ vi: 'Kính lúp 2.5x', en: 'Loupe 2.5x', ko: '루페 2.5x' }, locale)}
          </button>
    </div>
  );
  const masonry = (sizes: string, frame = '') =>
    photos.length === 1 ? (
      <figure ref={reg(0)} data-i={0} className={`mx-auto max-w-4xl ${frame}`}>
        {img(0, '(min-width: 1024px) 56rem, 100vw')}
        {caption(photos[0]) && <figcaption className="mt-2.5 font-sans text-[14px] text-ice-300">{caption(photos[0])}</figcaption>}
      </figure>
    ) : (
      <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
        {photos.map((p, i) => (
          <figure key={p.id} ref={reg(i)} data-i={i} className={`mb-6 break-inside-avoid transition-opacity duration-500 ${frame} ${dim(i)}`}>
            {img(i, sizes)}
            <figcaption className="mt-2 flex items-baseline justify-between gap-3">
              <span className="font-sans text-[12.5px] tabular-nums text-ice-100/55">{num(i)} / {total}</span>
              {caption(p) && <span className="truncate text-right font-sans text-[13.5px] text-ice-300">{caption(p)}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
    );

  if (mode === 'light-table') {
    body = (
      <div className="light-table rounded-[28px] p-4 md:p-7">
        {head}
        {masonry('(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw')}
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
              <span className="font-sans text-[15px] text-ice-300">{caption(p)}</span>
              <span className="font-sans text-[12.5px] tabular-nums text-ice-100/55">{num(i)} / {total}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    );
  } else if (mode === 'editorial-lookbook') {
    body = (
      <div>
        {quote && (
          <blockquote className="mx-auto mb-14 max-w-3xl text-center">
            <p className="font-[family-name:var(--font-serif-italic)] text-[clamp(1.6rem,3.4vw,2.8rem)] italic leading-[1.12] text-ice-100 [text-wrap:balance]">&ldquo;{quote}&rdquo;</p>
          </blockquote>
        )}
        {head}
        {masonry('(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw')}
      </div>
    );
  } else if (mode === 'museum-monograph') {
    body = (
      <div className="mx-auto grid max-w-[60rem] gap-16 md:gap-24">
        {photos.map((p, i) => (
          <figure key={p.id} ref={reg(i)} data-i={i} className={`museum-plate transition-opacity duration-500 ${dim(i)}`}>
            <div className="border border-white/15 p-3 md:p-6"><div className={p.width < p.height ? 'mx-auto max-w-[min(100%,58vh)]' : ''}>{img(i, "(min-width: 1024px) 56rem, 100vw")}</div></div>
            <figcaption className="mt-4 grid gap-2 border-t border-white/10 pt-3 md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-6">
              <span className="font-sans text-[12.5px] tabular-nums text-ice-100/70">{num(i)} / {total}</span>
              <span className="text-[14px] text-ice-300">{caption(p)}</span>
              {location && <span className="font-sans text-[12.5px] text-ice-100/50">{location}</span>}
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
            <p className="font-sans text-[12.5px] tabular-nums text-ice-100/60">{num(current)} / {total}</p>
            <p className="mt-3 font-display text-2xl leading-snug text-ice-100">{caption(photos[current]) || label}</p>
            <div className="mt-6 h-px overflow-hidden bg-white/10"><span className="block h-px origin-left bg-[#38BDF8] transition-transform duration-500" style={{ transform: `scaleX(${(current + 1) / photos.length})` }} /></div>
            {dossier && <div className="mt-6 text-[15px] leading-relaxed text-ice-300">{dossier}</div>}
          </div>
        </aside>
        <div className="grid gap-6 md:col-span-8 md:gap-10">
          {photos.map((p, i) => (
            <figure key={p.id} ref={reg(i)} data-i={i} className={`lg overflow-hidden rounded-[22px] p-2 transition-opacity duration-500 md:p-3 ${dim(i)}`}>
              <div className="overflow-hidden rounded-[14px]">{img(i, "(min-width: 768px) 60vw, 100vw")}</div>
              <figcaption className="flex items-baseline justify-between gap-4 px-2 pt-3"><span className="shrink-0 font-sans text-[12.5px] tabular-nums text-ice-100/60">{num(i)} / {total}</span>{caption(p) && <span className="truncate text-[14px] text-ice-300">{caption(p)}</span>}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    );
  }

  if (!photos.length) return null;
  return (
    <>
      {mode !== 'light-table' && mode !== 'editorial-lookbook' && <div className="mb-5 hidden justify-end md:flex"><button type="button" aria-pressed={loupe} onClick={() => { setLoupe((v) => !v); hideLoupe(); }} className={`hidden min-h-10 items-center gap-2 rounded-full border px-4 font-sans text-[13px] transition-colors md:inline-flex ${loupe ? 'border-[#38BDF8] text-[#7dd3fc]' : 'border-white/15 text-ice-100/80 hover:border-white/40'}`}>
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" strokeLinecap="round" /></svg>
            {pickLang({ vi: 'Kính lúp 2.5x', en: 'Loupe 2.5x', ko: '루페 2.5x' }, locale)}
          </button></div>}
      {body}
      <div ref={lensRef} aria-hidden className="loupe-lens" />
      <Lightbox photos={photos} index={index} onIndex={setIndex} onClose={() => setIndex(null)} label={label} gear={gear} />
    </>
  );
}
