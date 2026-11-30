'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { hexToRgb, motionFor, setAmbient, type MotionPreset } from '@/lib/ambientTheme';

type Pal = [string, string];
type Room = {
  pal: Pal;
  /** per-frame tint while scrolling (null = back to the cover palette) */
  setFrame: (p: Pal | null) => void;
  /** Color DNA: up to 5 signature swatches, and the active one (index) */
  dna: string[];
  setDna: (d: string[]) => void;
  hue: number | null;
  setHue: (h: number | null) => void;
  /** Neutral darkroom: colour-accurate #131417 surround for judging skin tones and grading */
  neutral: boolean;
  setNeutral: (v: boolean) => void;
};
const RoomCtx = createContext<Room>({ pal: ['#3B5B8C', '#2A3550'], setFrame: () => {}, dna: [], setDna: () => {}, hue: null, setHue: () => {}, neutral: false, setNeutral: () => {} });
/** The room's [primary, secondary] ambient colours. */
export const useAlbumTone = () => useContext(RoomCtx).pal;
export const useRoom = () => useContext(RoomCtx);

const cache = new Map<string, Promise<Pal | null>>();
/** Cached per-URL palette sampling (64px Sanity CDN thumbnail). */
export function samplePalette(src: string) {
  let p = cache.get(src);
  if (!p) { p = sample(src); cache.set(src, p); }
  return p;
}

/** Curated room colours for series whose covers do not carry their mood on their own. */
const CURATED: Record<string, [string, string]> = {
  'luminescent-red-sun': ['#B3261E', '#E8A33D'],
  'school-stage-concerts': ['#A8322D', '#D99A3E'],
  'luminescent-blue-moon': ['#2A3F9D', '#4C5FD7'],
  'doan-thanh-nien-the-cradle': ['#2A4BB8', '#3D2E8F'],
  'a-sunset-girl': ['#D9A441', '#C8643A'],
  'long-bien-footprints-of-time': ['#C99A3B', '#7A5A2E'],
};

const hex = (r: number, g: number, b: number) => `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

/** Two most characterful colours of an image: hue buckets weighted by saturation, skipping near-black and near-white. */
function sample(src: string): Promise<Pal | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = c.height = 40;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0, 40, 40);
        const d = ctx.getImageData(0, 0, 40, 40).data;
        const bins = Array.from({ length: 12 }, () => ({ w: 0, r: 0, g: 0, b: 0 }));
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i], g = d[i + 1], b = d[i + 2];
          const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 510;
          if (l < 0.08 || l > 0.94) continue;
          const sat = max === min ? 0 : (max - min) / (255 - Math.abs(max + min - 255));
          let h = 0;
          if (max !== min) {
            if (max === r) h = ((g - b) / (max - min)) % 6;
            else if (max === g) h = (b - r) / (max - min) + 2;
            else h = (r - g) / (max - min) + 4;
          }
          const bin = bins[(Math.floor(((h * 60 + 360) % 360) / 30)) % 12];
          const w = 0.15 + sat;
          bin.w += w; bin.r += r * w; bin.g += g * w; bin.b += b * w;
        }
        const top = bins.filter((x) => x.w > 0).sort((a, b) => b.w - a.w);
        if (!top.length) return resolve(null);
        const col = (x: (typeof top)[number]) => hex(x.r / x.w, x.g / x.w, x.b / x.w);
        resolve([col(top[0]), col(top[1] ?? top[0])]);
      } catch {
        resolve(null); // tainted canvas (no CORS) - keep the defaults
      }
    };
    img.onerror = () => resolve(null);
    img.src = src.includes('cdn.sanity.io') ? `${src}${src.includes('?') ? '&' : '?'}w=64&h=64&fit=crop` : src;
  });
}

/**
 * Colour-adaptive exhibition room for /gallery/[slug]: slow, blurred colour washes taken from the
 * cover (or the Studio accent / a curated pair) breathe over #060A10, and exposes --album-a / --album-b
 * so the liquid-glass surfaces inside pick up the same tint.
 */
export function AlbumRoom({ slug, cover, accent, secondary, motion, children }: { slug: string; cover: string; accent?: string; secondary?: string; motion?: MotionPreset; children: ReactNode }) {
  const preset = accent ? ([accent, secondary ?? CURATED[slug]?.[1] ?? accent] as [string, string]) : CURATED[slug];
  const [pal, setPal] = useState<Pal>(preset ?? ['#3B5B8C', '#2A3550']);
  const [frame, setFrame] = useState<Pal | null>(null);
  const [dna, setDna] = useState<string[]>([]);
  const [hue, setHue] = useState<number | null>(null);
  const [neutral, setNeutralState] = useState(false);
  useEffect(() => {
    let v = false;
    try { v = localStorage.getItem('brian.darkroom') === '1'; } catch {}
    if (v) { const r = requestAnimationFrame(() => setNeutralState(true)); return () => cancelAnimationFrame(r); }
  }, []);
  const setNeutral = (v: boolean) => { setNeutralState(v); try { localStorage.setItem('brian.darkroom', v ? '1' : '0'); } catch {} };
  const live: Pal = useMemo(() => (neutral ? ['#131417', '#131417'] : frame ?? pal), [neutral, frame, pal]);

  // drive the site-wide WebGL liquid backdrop with this folder's palette + choreography (calibrated low)
  useEffect(() => {
    setAmbient({ a: hexToRgb(live[1]), b: hexToRgb(live[0]), gain: neutral ? 0.08 : 0.42, ...motionFor(slug, motion) });
  }, [live, slug, motion, neutral]);
  useEffect(() => () => setAmbient(null), []);

  const hasPreset = !!preset;
  useEffect(() => {
    if (hasPreset) return;
    let live = true;
    sample(cover).then((p) => { if (live && p) setPal(p); });
    return () => { live = false; };
  }, [cover, hasPreset]);

  return (
    <RoomCtx.Provider value={{ pal: live, setFrame, dna, setDna, hue, setHue, neutral, setNeutral }}>
    <div data-darkroom={neutral || undefined} className="album-room relative isolate" style={{ ['--album-a' as string]: live[0], ['--album-b' as string]: live[1], ['--ambient-primary' as string]: live[0], ['--ambient-secondary' as string]: live[1] }}>
      <div aria-hidden className="album-washes">
        <span className="wash wash-a" />
        <span className="wash wash-b" />
        <span className="wash wash-c" />
      </div>
      {children}
    </div>
    </RoomCtx.Provider>
  );
}
