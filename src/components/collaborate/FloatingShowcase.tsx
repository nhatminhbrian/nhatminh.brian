'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { useEffect } from 'react';

export type MiniWork = { href: string; title: string; src: string; blur?: string };

/** Shared liquid-chrome gradient defs (silver body, cool blue sky reflection, hot specular). */
function ChromeDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.18" stopColor="#C9D3DE" />
        <stop offset="0.34" stopColor="#5E6B7A" />
        <stop offset="0.46" stopColor="#E9F2FA" />
        <stop offset="0.58" stopColor="#8FB8D9" />
        <stop offset="0.72" stopColor="#2B3542" />
        <stop offset="0.86" stopColor="#B7C4D1" />
        <stop offset="1" stopColor="#F4F7FA" />
      </linearGradient>
      <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="0.5" stopColor="#7DD3FC" stopOpacity="0.5" />
        <stop offset="1" stopColor="#0B1320" stopOpacity="0.9" />
      </linearGradient>
      <radialGradient id={`${id}-spec`} cx="0.32" cy="0.22" r="0.4">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
      </radialGradient>
      <filter id={`${id}-soft`} x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
    </defs>
  );
}

function ChromeCursor() {
  const d = 'M22 10 L22 104 Q22 112 29 107 L49 89 L64 122 Q67 129 74 126 L84 121 Q90 118 87 111 L72 79 L99 77 Q107 76 101 69 L30 5 Q22 -1 22 10 Z';
  return (
    <svg viewBox="0 0 120 140" className="h-full w-full overflow-visible" aria-hidden>
      <ChromeDefs id="cc" />
      <path d={d} transform="translate(6 10)" fill="#000" opacity="0.45" filter="url(#cc-soft)" />
      <path d={d} fill="url(#cc-body)" stroke="url(#cc-rim)" strokeWidth="3" strokeLinejoin="round" />
      <path d={d} fill="url(#cc-spec)" />
      <path d="M30 22 L30 86" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function ChromeEnvelope() {
  return (
    <svg viewBox="0 0 160 120" className="h-full w-full overflow-visible" aria-hidden>
      <ChromeDefs id="ce" />
      <rect x="14" y="26" width="140" height="90" rx="18" fill="#000" opacity="0.45" filter="url(#ce-soft)" />
      <rect x="8" y="16" width="144" height="92" rx="18" fill="url(#ce-body)" stroke="url(#ce-rim)" strokeWidth="3" />
      <path d="M14 26 Q80 84 146 26" fill="none" stroke="#0B1320" strokeOpacity="0.55" strokeWidth="5" strokeLinecap="round" />
      <path d="M14 24 Q80 80 146 24" fill="none" stroke="#FFFFFF" strokeOpacity="0.9" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M16 102 L62 64 M144 102 L98 64" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
      <rect x="8" y="16" width="144" height="92" rx="18" fill="url(#ce-spec)" />
    </svg>
  );
}

type Slot = { kind: 'work' | 'cursor' | 'envelope'; tilt: number; lift: number; depth: number; w: string };
const SLOTS: Slot[] = [
  { kind: 'work', tilt: -9, lift: 18, depth: 0.6, w: 'w-[22vw] max-w-[170px] md:w-[8.5vw] md:max-w-[140px]' },
  { kind: 'cursor', tilt: -12, lift: -6, depth: 1.4, w: 'w-[16vw] max-w-[120px] md:w-[6.5vw] md:max-w-[110px]' },
  { kind: 'work', tilt: 6, lift: 4, depth: 0.8, w: 'w-[26vw] max-w-[200px] md:w-[10vw] md:max-w-[160px]' },
  { kind: 'work', tilt: -3, lift: 26, depth: 0.5, w: 'hidden md:block md:w-[8vw] md:max-w-[130px]' },
  { kind: 'envelope', tilt: 10, lift: -2, depth: 1.5, w: 'w-[20vw] max-w-[150px] md:w-[8vw] md:max-w-[130px]' },
  { kind: 'work', tilt: 8, lift: 14, depth: 0.7, w: 'w-[22vw] max-w-[170px] md:w-[8.5vw] md:max-w-[140px]' },
];

function Floater({ slot, i, px, py, children }: { slot: Slot; i: number; px: MotionValue<number>; py: MotionValue<number>; children: React.ReactNode }) {
  const x = useTransform(px, (v) => v * 18 * slot.depth);
  const y = useTransform(py, (v) => v * 12 * slot.depth);
  const rotateY = useTransform(px, (v) => v * 14 * slot.depth);
  const rotateX = useTransform(py, (v) => -v * 10 * slot.depth);
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={`shrink-0 ${slot.w}`}
      style={{ marginBottom: slot.lift }}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.15 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div style={{ x, y, rotateX, rotateY, rotateZ: slot.tilt, transformPerspective: 900 }}>
        <motion.div
          animate={reduce ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 5 + i * 0.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          {children}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** Bottom strip: tilted miniature works alternating with two liquid-chrome objects, parallax on pointer. */
export function FloatingShowcase({ works }: { works: MiniWork[] }) {
  const reduce = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const px = useSpring(rx, { stiffness: 60, damping: 18 });
  const py = useSpring(ry, { stiffness: 60, damping: 18 });

  useEffect(() => {
    if (reduce) return;
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (!fine) return;
    const on = (e: PointerEvent) => {
      rx.set((e.clientX / window.innerWidth) * 2 - 1);
      ry.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', on, { passive: true });
    return () => window.removeEventListener('pointermove', on);
  }, [reduce, rx, ry]);

  let w = 0;
  return (
    <div aria-label="Selected work" className="pointer-events-none relative flex items-end justify-center gap-[3vw] px-4 [perspective:1000px] md:gap-[2.2vw]">
      {SLOTS.map((slot, i) => {
        if (slot.kind !== 'work') {
          return (
            <Floater key={i} slot={slot} i={i} px={px} py={py}>
              <div className="aspect-square drop-shadow-[0_18px_30px_rgb(0_0_0/0.55)]">{slot.kind === 'cursor' ? <ChromeCursor /> : <ChromeEnvelope />}</div>
            </Floater>
          );
        }
        const work = works[w++];
        if (!work) return null;
        return (
          <Floater key={i} slot={slot} i={i} px={px} py={py}>
            <Link
              href={work.href}
              tabIndex={-1}
              className="pointer-events-auto block overflow-hidden rounded-xl border border-white/15 bg-night-900 shadow-[0_24px_50px_-18px_rgb(0_0_0/0.85)]"
            >
              <span className="relative block aspect-[4/5]">
                <Image src={work.src} alt={work.title} fill sizes="200px" quality={60} className="object-cover" placeholder={work.blur ? 'blur' : 'empty'} blurDataURL={work.blur || undefined} />
              </span>
            </Link>
          </Floater>
        );
      })}
    </div>
  );
}
