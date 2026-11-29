'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import type { ResolvedMedia } from '@/data/types';
import { useLocale } from '@/components/i18n/LanguageProvider';
import { INTRO_KEY } from './introGate';

const EASE = [0.22, 1, 0.36, 1] as const;
const TOTAL = 3.5; // seconds
const EXIT_AT = 2.6 / TOTAL; // stage 3 start, as a fraction of the timeline
const INK = '#F4F7FA';
const STAGE = '#0B1118'; // nocturnal charcoal-slate, so the hand-off into #070D14 has no luminance jump

/** Scatter slots in viewport %; w in vw (desktop) or vw (mobile); a = aspect w/h. Outer frames bleed past the edges. */
type Slot = { x: number; y: number; w: number; a: number; z: number };
const DESKTOP: Slot[] = [
  { x: -3, y: 9, w: 15, a: 4 / 5, z: 1.06 },
  { x: 17, y: 3, w: 10, a: 1, z: 1.03 },
  { x: 38, y: 12, w: 8, a: 4 / 5, z: 1.05 },
  { x: 62, y: 5, w: 11, a: 3 / 2, z: 1.04 },
  { x: 86, y: 14, w: 16, a: 4 / 5, z: 1.07 },
  { x: 12, y: 40, w: 9, a: 1, z: 1.03 },
  { x: 77, y: 42, w: 10, a: 1, z: 1.05 },
  { x: -5, y: 64, w: 14, a: 3 / 2, z: 1.04 },
  { x: 24, y: 72, w: 11, a: 4 / 5, z: 1.06 },
  { x: 48, y: 78, w: 9, a: 1, z: 1.03 },
  { x: 66, y: 70, w: 12, a: 4 / 5, z: 1.05 },
  { x: 89, y: 72, w: 13, a: 1, z: 1.06 },
];
const MOBILE: Slot[] = [
  { x: -7, y: 7, w: 31, a: 4 / 5, z: 1.06 },
  { x: 40, y: 4, w: 21, a: 1, z: 1.03 },
  { x: 75, y: 13, w: 33, a: 4 / 5, z: 1.05 },
  { x: 7, y: 33, w: 20, a: 1, z: 1.04 },
  { x: 79, y: 41, w: 24, a: 4 / 5, z: 1.06 },
  { x: -9, y: 58, w: 29, a: 3 / 4, z: 1.05 },
  { x: 70, y: 63, w: 22, a: 1, z: 1.03 },
  { x: 19, y: 76, w: 26, a: 4 / 5, z: 1.05 },
  { x: 53, y: 84, w: 24, a: 1, z: 1.04 },
];

const SKIP = { vi: 'Nhấp hoặc chạm để bỏ qua', en: 'Click or tap to skip', ko: '클릭하거나 탭하여 건너뛰기' } as const;

function Frame({ s, i, m, mobile }: { s: Slot; i: number; m: ResolvedMedia; mobile: boolean }) {
  const inAt = 0.3 + i * 0.022; // stagger from ~1.05s to ~1.9s
  const cx = s.x + s.w / 2;
  const cy = s.y + (s.w / s.a) * (mobile ? 0.46 : 1.6) / 2;
  const out = { x: `${(cx - 50) * 1.8}vw`, y: `${(cy - 50) * 1.8}vh` };
  const times = [0, inAt, inAt + 0.12, EXIT_AT, 1];
  return (
    <motion.div
      className={`absolute overflow-hidden rounded-[2px] bg-white/[0.04] ${mobile ? 'md:hidden' : 'hidden md:block'}`}
      style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}vw`, aspectRatio: s.a }}
      initial={{ opacity: 0, scale: 0.92, x: 0, y: 0 }}
      animate={{
        opacity: [0, 0, 1, 1, 0],
        scale: [0.92, 0.92, 1, s.z, s.z + 0.08], // slow drift in depth during the hold
        x: ['0vw', '0vw', '0vw', '0vw', out.x],
        y: ['0vh', '0vh', '0vh', `${i % 2 ? -0.6 : 0.6}vh`, out.y],
      }}
      transition={{ duration: TOTAL, times, ease: ['linear', EASE, 'easeInOut', EASE] }}
    >
      <Image src={m.src} alt="" fill sizes={mobile ? '34vw' : '16vw'} quality={60} className="object-cover" />
    </motion.div>
  );
}

/**
 * Site-wide intro: macro letterform close-up zooming out (0-1.1s), wordmark + constellation
 * reveal (1.1-2.6s), zoom-out into the site (2.6-3.5s). Once per session, skippable,
 * hidden before paint by the head gate script when it should not play.
 */
export function IntroSplash({ photos }: { photos: ResolvedMedia[] }) {
  const pathname = usePathname();
  const { locale } = useLocale();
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

  if (done || pathname.startsWith('/studio') || !photos.length) return null;

  return (
    <motion.div
      role="presentation"
      onClick={finish}
      className="intro-splash fixed inset-0 z-[100] h-[100dvh] w-screen cursor-pointer overflow-hidden"
      style={{ color: INK, background: STAGE }}
      initial={{ opacity: 1, scale: 1 }}
      animate={{ opacity: [1, 1, 0], scale: [1, 1, 0.88] }}
      transition={{ duration: TOTAL, times: [0, EXIT_AT, 1], ease: ['linear', EASE] }}
    >
      {DESKTOP.map((s, i) => <Frame key={`d${i}`} s={s} i={i} m={photos[i % photos.length]} mobile={false} />)}
      {MOBILE.map((s, i) => <Frame key={`m${i}`} s={s} i={i} m={photos[i % photos.length]} mobile />)}

      {/* Wordmark is set at 22x its resting size and scaled down, so the macro frames stay razor sharp.
          The wrapper centres it; with origin 50% the seam between "i" and "a" sits on the centre line. */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <motion.p
          aria-label="Brian."
          className="whitespace-nowrap font-sans text-[792px] font-semibold leading-none tracking-[-0.03em] sm:text-[1056px] md:text-[1320px]"
          style={{ transformOrigin: '50% 50%' }}
          initial={{ scale: 1 }}
          animate={{ scale: [1, 1, 1 / 22, 1 / 22] }}
          transition={{ duration: TOTAL, times: [0, 0.04, 0.314, 1], ease: ['linear', EASE, 'linear'] }}
        >
          Brian.
        </motion.p>
      </div>
      <motion.p
        className="absolute inset-x-0 top-[calc(50%+1.6rem)] text-center text-[0.625rem] uppercase tracking-[0.16em] sm:top-[calc(50%+2.1rem)] md:top-[calc(50%+2.6rem)]"
        style={{ color: 'rgb(244 247 250 / 0.5)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 1, 1] }}
        transition={{ duration: TOTAL, times: [0, 0.28, 0.36, 1] }}
      >
        @_wandergraph_
      </motion.p>

      <p className="absolute inset-x-0 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] text-center text-[0.625rem] uppercase tracking-[0.14em]" style={{ color: 'rgb(244 247 250 / 0.4)' }}>
        {SKIP[locale] ?? SKIP.en}
      </p>
      <motion.div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-px origin-left bg-[#F4F7FA]/50"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: TOTAL, ease: 'linear' }}
      />
    </motion.div>
  );
}
