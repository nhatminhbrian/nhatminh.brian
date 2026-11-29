'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { ResolvedMedia } from '@/data/types';
import { INTRO_KEY } from './introGate';

const EASE = [0.22, 1, 0.36, 1] as const;
const TOTAL = 5; // seconds
const LOCK = 2.0 / TOTAL; // wordmark locks into Ice White
const EXIT = 3.9 / TOTAL; // zoom-out reveal starts
const STAGE = '#080B1A';
/** 1977 Apple rainbow, minus the red: green, yellow, orange, purple, blue */
const RAINBOW = ['#61BB46', '#FDB827', '#F5821F', '#963D97', '#009DDC'] as const;
const ICE = '#F4F7FA';

type Glyph = {
  ch: string;
  /** glyph shown once locked: the real letter, so the final wordmark matches the site exactly */
  lock: string;
  /** contrasting entry pose, animated to identity by LOCK */
  from: { x?: string; y?: string; scaleX?: number; scaleY?: number; skewX?: number };
  delay: number; // seconds
  outline?: boolean;
  color: string;
  echo: string; // registration offset in the next stripe colour
};

const GLYPHS: Glyph[] = [
  { ch: 'B', lock: 'B', from: { x: '-38%', scaleX: 1.65 }, delay: 0, color: RAINBOW[0], echo: RAINBOW[1] },
  { ch: 'r', lock: 'r', from: { y: '-22%', scaleX: 0.55 }, delay: 0.12, color: RAINBOW[1], echo: RAINBOW[2] },
  { ch: 'ı', lock: 'i', from: { scaleY: 1.55, skewX: -16 }, delay: 0.24, color: RAINBOW[2], echo: RAINBOW[3] }, // dotless i: the dot is its own pill
  { ch: 'a', lock: 'a', from: { y: '18%', scaleX: 1.2 }, delay: 0.36, outline: true, color: RAINBOW[3], echo: RAINBOW[4] },
  { ch: 'n', lock: 'n', from: { y: '38%', scaleX: 0.7 }, delay: 0.48, color: RAINBOW[4], echo: RAINBOW[0] },
];

/** One letter: rainbow launch layer (or hollow stroke) cross-fading into the Ice White lock layer. */
function Letter({ g, children }: { g: Glyph; children?: ReactNode }) {
  const t0 = g.delay / TOTAL;
  const times = [0, t0, Math.min(LOCK, t0 + 0.12), LOCK, 1];
  const f = g.from;
  return (
    <motion.span
      className="relative inline-block origin-bottom"
      initial={{ opacity: 0, x: f.x ?? '0%', y: f.y ?? '0%', scaleX: f.scaleX ?? 1, scaleY: f.scaleY ?? 1, skewX: f.skewX ?? 0 }}
      animate={{
        opacity: [0, 0, 1, 1, 1],
        x: [f.x ?? '0%', f.x ?? '0%', f.x ?? '0%', '0%', '0%'],
        y: [f.y ?? '0%', f.y ?? '0%', f.y ?? '0%', '0%', '0%'],
        scaleX: [f.scaleX ?? 1, f.scaleX ?? 1, f.scaleX ?? 1, 1, 1],
        scaleY: [f.scaleY ?? 1, f.scaleY ?? 1, f.scaleY ?? 1, 1, 1],
        skewX: [f.skewX ?? 0, f.skewX ?? 0, f.skewX ?? 0, 0, 0],
      }}
      transition={{ duration: TOTAL, times, ease: ['linear', 'linear', EASE, 'linear'] }}
    >
      {/* launch layer: stripe colour with a registration offset, or a hollow stroke for "a" */}
      <motion.span
        aria-hidden
        className="absolute inset-0"
        style={g.outline
          ? { color: 'transparent', WebkitTextStroke: `2.5px ${g.color}` }
          : { color: g.color, textShadow: `0.035em 0.035em 0 ${g.echo}` }}
        animate={{ opacity: [1, 1, 0, 0] }}
        transition={{ duration: TOTAL, times: [0, LOCK - 0.02, LOCK + 0.06, 1] }}
      >
        {g.ch}
      </motion.span>
      {g.outline && (
        <motion.span
          aria-hidden
          className="absolute inset-0"
          style={{ color: g.color }}
          animate={{ opacity: [0, 0, 1, 0, 0] }}
          transition={{ duration: TOTAL, times: [0, LOCK - 0.1, LOCK - 0.03, LOCK + 0.06, 1] }}
        >
          {g.ch}
        </motion.span>
      )}
      {/* lock layer: Ice White */}
      <motion.span
        style={{ color: ICE }}
        animate={{ opacity: [0, 0, 1, 1] }}
        transition={{ duration: TOTAL, times: [0, LOCK - 0.02, LOCK + 0.06, 1] }}
      >
        {g.lock}
      </motion.span>
      {children}
    </motion.span>
  );
}

/** Orbit slots for the archival constellation (polar, % of the stage). */
const ORBIT = [
  { a: -150, r: 38, w: 13 }, { a: -100, r: 36, w: 9 }, { a: -40, r: 40, w: 12 }, { a: 5, r: 42, w: 10 },
  { a: 50, r: 38, w: 12 }, { a: 105, r: 36, w: 9 }, { a: 155, r: 40, w: 11 }, { a: 200, r: 41, w: 10 },
];

/**
 * 5s retro-futuristic kinetic intro. 0-2s: per-glyph collision through contrasting
 * wide / thin / tall / outline poses in the retro Apple rainbow; 2-3.9s: lock into Ice White with an
 * archival constellation; 3.9-5s: scale 1 -> 0.9 and fade into the site, then unmount.
 * Transforms and opacity only. Once per session, click/tap/Escape to skip.
 */
export function IntroSplash({ photos }: { photos: ResolvedMedia[] }) {
  const pathname = usePathname();
  const [done, setDone] = useState(false);

  const finish = useCallback(() => {
    setDone(true);
    document.body.style.overflow = '';
    document.documentElement.dataset.introSkip = '1';
  }, []);

  useEffect(() => {
    if (document.documentElement.dataset.introSkip) {
      const r = requestAnimationFrame(() => setDone(true));
      return () => cancelAnimationFrame(r);
    }
    try { sessionStorage.setItem(INTRO_KEY, '1'); } catch {}
    document.body.style.overflow = 'hidden';
    const t = window.setTimeout(finish, TOTAL * 1000);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish(); };
    window.addEventListener('keydown', onKey);
    return () => { window.clearTimeout(t); window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [finish]);

  if (done || pathname.startsWith('/studio')) return null;
  const frames = photos.slice(0, 8);
  const mono = 'font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[10px] uppercase tracking-[0.16em]';

  return (
    <motion.div
      role="presentation"
      onClick={finish}
      className="intro-splash fixed inset-0 z-[100] h-[100dvh] w-screen cursor-pointer overflow-hidden"
      style={{ background: STAGE }}
      initial={{ opacity: 1, scale: 1 }}
      animate={{ opacity: [1, 1, 0], scale: [1, 1, 0.9] }}
      transition={{ duration: TOTAL, times: [0, EXIT, 1], ease: ['linear', EASE] }}
    >
      {/* CRT micro-scanlines */}
      <div aria-hidden className="absolute inset-0 opacity-[0.07]" style={{ background: 'repeating-linear-gradient(0deg, #fff 0 1px, transparent 1px 3px)' }} />

      {/* archival constellation, 2s - 3.9s */}
      <motion.div
        aria-hidden
        className="absolute inset-0"
        initial={{ rotate: -6 }}
        animate={{ rotate: [-6, -6, 4] }}
        transition={{ duration: TOTAL, times: [0, LOCK, 1], ease: 'linear' }}
      >
        {frames.map((m, i) => {
          const o = ORBIT[i % ORBIT.length];
          const rad = (o.a * Math.PI) / 180;
          const at = LOCK + i * 0.016;
          return (
            <motion.div
              key={m.id}
              className="absolute overflow-hidden rounded-[2px] ring-1 ring-white/10"
              style={{ left: `calc(50% + ${Math.cos(rad) * o.r}vw)`, top: `calc(50% + ${Math.sin(rad) * o.r * 0.9}vh)`, width: `clamp(64px, ${o.w}vw, 170px)`, aspectRatio: '4 / 5', translateX: '-50%', translateY: '-50%' }}
              initial={{ opacity: 0, scale: 0.86 }}
              animate={{ opacity: [0, 0, 0.9, 0.9, 0], scale: [0.86, 0.86, 1, 1.04, 1.1] }}
              transition={{ duration: TOTAL, times: [0, at, at + 0.08, EXIT, 1], ease: 'easeOut' }}
            >
              <Image src={m.src} alt="" fill sizes="170px" quality={55} className="object-cover" />
            </motion.div>
          );
        })}
      </motion.div>

      {/* telemetry framing */}
      <motion.p
        className={`absolute left-[max(1.25rem,4vw)] top-[calc(1.25rem+env(safe-area-inset-top))] flex items-center gap-2 text-[#F4F7FA]/75 ${mono}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 1, 1] }}
        transition={{ duration: TOTAL, times: [0, LOCK - 0.05, LOCK + 0.03, 1] }}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#61BB46]" />REC // BRIAN.ARCHIVE
      </motion.p>

      {/* the wordmark */}
      <div className="absolute inset-0 grid place-items-center">
        <h2
          aria-label="Brian."
          className="brand-mark flex items-end whitespace-nowrap text-[clamp(64px,15vw,168px)] font-normal leading-none"
        >
          <Letter g={GLYPHS[0]} />
          <Letter g={GLYPHS[1]} />
          <Letter g={GLYPHS[2]}>
            {/* oversized pill dot bouncing into place */}
            <motion.span
              aria-hidden
              className="absolute left-1/2 top-[0.08em] h-[0.15em] w-[0.09em] -translate-x-1/2 rounded-full"
              style={{ background: RAINBOW[2] }}
              initial={{ opacity: 0, y: '-260%', scaleY: 1.8 }}
              animate={{ opacity: [0, 0, 1, 1, 0, 0], y: ['-260%', '-260%', '30%', '0%', '0%', '0%'], scaleY: [1.8, 1.8, 0.7, 1, 1, 1] }}
              transition={{ duration: TOTAL, times: [0, 0.05, 0.25, LOCK - 0.02, LOCK + 0.06, 1], ease: ['linear', 'easeIn', EASE, 'linear', 'linear'] }}
            />
          </Letter>
          <Letter g={GLYPHS[3]} />
          <Letter g={GLYPHS[4]} />
          {/* telemetry dot pops at 1.2s, amber -> phosphor cyan */}
          <span className="relative ml-[0.02em] inline-block h-[0.18em] w-[0.18em] self-end mb-[0.04em]">
            <motion.span
              className="absolute inset-0 rounded-full"
              style={{ background: RAINBOW[1], boxShadow: `0 0 0.25em ${RAINBOW[1]}` }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 0, 1.35, 1, 1], opacity: [0, 0, 1, 0, 0] }}
              transition={{ duration: TOTAL, times: [0, 1.7 / TOTAL, 1.85 / TOTAL, 2.2 / TOTAL, 1], ease: EASE }}
            />
            <motion.span
              className="absolute inset-0 rounded-full"
              style={{ background: '#38BDF8', boxShadow: '0 0 0.3em #38BDF8' }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 0, 1, 1], opacity: [0, 0, 1, 1] }}
              transition={{ duration: TOTAL, times: [0, 1.9 / TOTAL, 2.2 / TOTAL, 1], ease: EASE }}
            />
          </span>
        </h2>
      </div>

      <p className={`absolute inset-x-0 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] text-center text-[#F4F7FA]/40 ${mono}`}>
        Click / tap to skip
      </p>
      <motion.div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-px origin-left"
        style={{ background: `linear-gradient(90deg, ${RAINBOW.join(', ')})` }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: TOTAL, ease: 'linear' }}
      />
    </motion.div>
  );
}
