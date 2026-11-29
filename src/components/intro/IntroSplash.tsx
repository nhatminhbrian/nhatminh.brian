'use client';

import { motion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { INTRO_KEY } from './introGate';

const EASE = [0.22, 1, 0.36, 1] as const;
const TOTAL = 3.4; // seconds
const LOCK = 1.3 / TOTAL; // glyphs snap into alignment
const EXIT = 2.7 / TOTAL; // scale-out cross-fade into the Hero
const STAGE = '#070D14'; // 1:1 with the Hero canvas
const ICE = '#F4F7FA';
const WIRE = 'rgba(244, 247, 250, 0.75)';
const SLATE = 'rgba(244, 247, 250, 0.45)';
const CYAN = '#38BDF8';

type Glyph = {
  ch: string;
  lock: string;
  from: { x?: string; y?: string; scaleX?: number; scaleY?: number; skewX?: number };
  delay: number;
};

/** Wide-block B, condensed r, tall slanted i, hollow a, compressed n. */
const GLYPHS: Glyph[] = [
  { ch: 'B', lock: 'B', from: { x: '-34%', scaleX: 1.6 }, delay: 0 },
  { ch: 'r', lock: 'r', from: { y: '-20%', scaleX: 0.5 }, delay: 0.08 },
  { ch: 'i', lock: 'i', from: { scaleY: 1.5, skewX: -14 }, delay: 0.16 },
  { ch: 'a', lock: 'a', from: { y: '16%', scaleX: 1.25 }, delay: 0.24 },
  { ch: 'n', lock: 'n', from: { y: '30%', scaleX: 0.62 }, delay: 0.32 },
];

/** One letter: wireframe stroke during the morph, solid Ice White fill on lock-in. */
function Letter({ g, children }: { g: Glyph; children?: ReactNode }) {
  const t0 = g.delay / TOTAL;
  const times = [0, t0, Math.min(LOCK - 0.05, t0 + 0.1), LOCK, 1];
  const f = g.from;
  const v = (a: string | number | undefined, d: string | number) => a ?? d;
  return (
    <motion.span
      className="relative inline-block origin-bottom"
      initial={{ opacity: 0, x: v(f.x, '0%'), y: v(f.y, '0%'), scaleX: v(f.scaleX, 1), scaleY: v(f.scaleY, 1), skewX: v(f.skewX, 0) }}
      animate={{
        opacity: [0, 0, 1, 1, 1],
        x: [v(f.x, '0%'), v(f.x, '0%'), v(f.x, '0%'), '0%', '0%'],
        y: [v(f.y, '0%'), v(f.y, '0%'), v(f.y, '0%'), '0%', '0%'],
        scaleX: [v(f.scaleX, 1), v(f.scaleX, 1), v(f.scaleX, 1), 1, 1],
        scaleY: [v(f.scaleY, 1), v(f.scaleY, 1), v(f.scaleY, 1), 1, 1],
        skewX: [v(f.skewX, 0), v(f.skewX, 0), v(f.skewX, 0), 0, 0],
      }}
      transition={{ duration: TOTAL, times, ease: ['linear', 'linear', EASE, 'linear'] }}
    >
      <motion.span
        aria-hidden
        className="absolute inset-0"
        style={{ color: 'transparent', WebkitTextStroke: `1.5px ${WIRE}` }}
        animate={{ opacity: [1, 1, 0, 0] }}
        transition={{ duration: TOTAL, times: [0, LOCK - 0.02, LOCK + 0.05, 1] }}
      >
        {g.ch}
      </motion.span>
      <motion.span
        style={{ color: ICE }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 1, 1] }}
        transition={{ duration: TOTAL, times: [0, LOCK - 0.02, LOCK + 0.05, 1] }}
      >
        {g.lock}
      </motion.span>
      {children}
    </motion.span>
  );
}

/** Viewfinder corner tick. */
function Tick({ className }: { className: string }) {
  return (
    <span aria-hidden className={`absolute h-4 w-4 ${className}`}>
      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2" style={{ background: SLATE }} />
      <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2" style={{ background: SLATE }} />
    </span>
  );
}

/**
 * 3.4s monochrome + site-blue intro. 0-1.3s: wireframe glyphs morph through contrasting
 * poses; 1.3s: snap to solid Ice White, blue terminal dot ignites; 2.7-3.4s: scale-out
 * cross-fade into the #070D14 Hero. Transforms and opacity only; click/tap/Escape skips.
 * prefers-reduced-motion never mounts it (see introGate).
 */
export function IntroSplash() {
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
  const mono = 'font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[10px] uppercase tracking-[0.18em]';

  return (
    <motion.div
      role="presentation"
      onClick={finish}
      className="intro-splash fixed inset-0 z-[100] h-[100dvh] w-screen cursor-pointer overflow-hidden"
      style={{ background: STAGE }}
      initial={{ opacity: 1, scale: 1 }}
      animate={{ opacity: [1, 1, 0], scale: [1, 1, 1.04] }}
      transition={{ duration: TOTAL, times: [0, EXIT, 1], ease: ['linear', EASE] }}
    >
      {/* architectural grid hairlines */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          backgroundPosition: 'center center',
        }}
      />

      {/* micro-labels */}
      <motion.p
        className={`absolute left-[max(1.25rem,4vw)] top-[calc(1.25rem+env(safe-area-inset-top))] ${mono}`}
        style={{ color: SLATE }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 1] }}
        transition={{ duration: TOTAL, times: [0, 0.12, 1] }}
      >
        HANOI // 2026
      </motion.p>
      <motion.p
        className={`absolute right-[max(1.25rem,4vw)] top-[calc(1.25rem+env(safe-area-inset-top))] flex items-center gap-2 ${mono}`}
        style={{ color: SLATE }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 1] }}
        transition={{ duration: TOTAL, times: [0, 0.12, 1] }}
      >
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: CYAN, boxShadow: `0 0 6px ${CYAN}` }} />
        CANON EOS 6D // ARCHIVE
      </motion.p>

      {/* the wordmark, framed by viewfinder ticks */}
      <div className="absolute inset-0 grid place-items-center">
        <div className="relative px-[clamp(20px,5vw,72px)] py-[clamp(24px,5vw,64px)]">
          <motion.div
            aria-hidden
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.12 }}
            animate={{ opacity: [0, 1, 1], scale: [1.12, 1, 1] }}
            transition={{ duration: TOTAL, times: [0, LOCK, 1], ease: EASE }}
          >
            <Tick className="-left-2 -top-2" />
            <Tick className="-right-2 -top-2" />
            <Tick className="-bottom-2 -left-2" />
            <Tick className="-bottom-2 -right-2" />
          </motion.div>

          {/* 1px blue laser sweep, top to bottom across the frame */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-x-[-12%] inset-y-0"
            initial={{ opacity: 0, y: '0%' }}
            animate={{ opacity: [0, 0, 0.9, 0.9, 0, 0], y: ['0%', '0%', '0%', '100%', '100%', '100%'] }}
            transition={{ duration: TOTAL, times: [0, 0.08, 0.12, LOCK + 0.02, LOCK + 0.1, 1], ease: ['linear', 'linear', 'easeInOut', 'linear', 'linear'] }}
          >
            <span className="absolute inset-x-0 top-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${CYAN} 20%, ${CYAN} 80%, transparent)`, boxShadow: `0 0 12px ${CYAN}` }} />
          </motion.div>

          <h2 aria-label="Brian." className="brand-mark relative flex items-end whitespace-nowrap text-[clamp(64px,15vw,168px)] font-normal leading-none">
            {GLYPHS.map((g) => <Letter key={g.ch} g={g} />)}
            {/* terminal dot in the site blue */}
            <span className="relative ml-[0.03em] mb-[0.215em] inline-block h-[0.12em] w-[0.12em] self-end">
              <motion.span
                className="absolute inset-0 rounded-full"
                style={{ background: CYAN, boxShadow: '0 0 0.35em rgba(56, 189, 248, 0.35), 0 0 0.12em rgba(56, 189, 248, 0.6)' }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 0, 1.4, 1, 1], opacity: [0, 0, 1, 1, 1] }}
                transition={{ duration: TOTAL, times: [0, LOCK - 0.01, LOCK + 0.05, LOCK + 0.12, 1], ease: EASE }}
              />
            </span>
          </h2>
        </div>
      </div>

      <p className={`absolute inset-x-0 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] text-center ${mono}`} style={{ color: 'rgba(244, 247, 250, 0.3)' }}>
        Click / tap to skip
      </p>
      <motion.div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-px origin-left"
        style={{ background: `linear-gradient(90deg, #2962FF, ${CYAN})` }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: TOTAL, ease: 'linear' }}
      />
    </motion.div>
  );
}
