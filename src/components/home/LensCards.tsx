'use client';

import { useRef, useState } from 'react';
import { L } from '@/components/i18n/LanguageProvider';
import { Reveal } from '@/components/Reveal';

type Loc = { vi: string; en: string; ko: string };
export type Lens = { index: string; label: Loc; meta: string; title: Loc; sub: Loc; body: Loc[] };
type Side = 'A' | 'B';

const TONE: Record<Side, { glow: string; border: string }> = {
  A: { glow: 'rgba(56, 189, 248, 0.15)', border: 'hover:border-sky-400/45' }, // quantitative, ice-blue
  B: { glow: 'rgba(245, 158, 11, 0.14)', border: 'hover:border-amber-400/45' }, // visual storytelling, golden amber
};

/** Economics lens: 4 calibrated corner crosshairs, cursor axis guides, and a wide-horizon growth curve with area fill. */
function Analyst() {
  const t = 'pointer-events-none absolute h-5 w-5 border-sky-400/65 opacity-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100';
  const plus = 'after:absolute after:h-2.5 after:w-px after:bg-sky-400/65 before:absolute before:h-px before:w-2.5 before:bg-sky-400/65';
  return (
    <>
      <span aria-hidden className="lens-grid pointer-events-none absolute inset-0 rounded-[28px] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      {/* cursor axis guides (positions come from --mx / --my) */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 h-px bg-sky-400/[0.12] opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ top: 'var(--my, 50%)' }} />
      <span aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-sky-400/[0.12] opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ left: 'var(--mx, 50%)' }} />
      {/* L-ticks with a + marker, snapping inward */}
      <span aria-hidden className={`${t} ${plus} left-3 top-3 border-l border-t group-hover:left-5 group-hover:top-5 after:-left-[5px] after:-top-[5px] before:-left-[5px] before:-top-[5px]`} />
      <span aria-hidden className={`${t} ${plus} right-3 top-3 border-r border-t group-hover:right-5 group-hover:top-5 after:-right-[5px] after:-top-[5px] before:-right-[5px] before:-top-[5px]`} />
      <span aria-hidden className={`${t} ${plus} bottom-3 left-3 border-b border-l group-hover:bottom-5 group-hover:left-5 after:-bottom-[5px] after:-left-[5px] before:-bottom-[5px] before:-left-[5px]`} />
      <span aria-hidden className={`${t} ${plus} bottom-3 right-3 border-b border-r group-hover:bottom-5 group-hover:right-5 after:-bottom-[5px] after:-right-[5px] before:-bottom-[5px] before:-right-[5px]`} />
      {/* wide-horizon macro growth curve along the lower right */}
      <svg aria-hidden viewBox="0 0 420 140" preserveAspectRatio="xMaxYMax meet" className="pointer-events-none absolute bottom-0 right-0 h-[38%] w-[78%] opacity-0 transition-opacity duration-500 group-hover:opacity-100">
        <defs>
          <linearGradient id="lens-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(56,189,248,0.16)" />
            <stop offset="100%" stopColor="rgba(56,189,248,0)" />
          </linearGradient>
        </defs>
        {[28, 62, 96, 130].map((y) => <line key={y} x1="0" x2="420" y1={y} y2={y} stroke="rgba(56,189,248,0.08)" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
        <path className="lens-area" d="M0 128 C70 124 110 112 160 100 S250 70 300 52 S380 18 420 10 L420 140 L0 140 Z" fill="url(#lens-area)" />
        <path className="lens-draw" d="M0 128 C70 124 110 112 160 100 S250 70 300 52 S380 18 420 10" stroke="#38BDF8" strokeWidth="1.6" strokeLinecap="round" fill="none" pathLength={1} vectorEffect="non-scaling-stroke" />
        {[[160, 100, 0], [300, 52, 1], [412, 12, 2]].map(([x, y, k]) => (
          <circle key={k} className="lens-node" style={{ transitionDelay: `${500 + k * 220}ms` }} cx={x} cy={y} r="3.5" fill="#38BDF8" />
        ))}
      </svg>
    </>
  );
}

/** Communication lens: viewfinder brackets that tighten into focus + a slow aperture ring. */
function Viewfinder() {
  const c = 'pointer-events-none absolute h-6 w-6 border-amber-300/70 opacity-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100';
  return (
    <>
      <span aria-hidden className={`${c} left-2 top-2 rounded-tl-[10px] border-l-2 border-t-2 group-hover:left-4 group-hover:top-4`} />
      <span aria-hidden className={`${c} right-2 top-2 rounded-tr-[10px] border-r-2 border-t-2 group-hover:right-4 group-hover:top-4`} />
      <span aria-hidden className={`${c} bottom-2 left-2 rounded-bl-[10px] border-b-2 border-l-2 group-hover:bottom-4 group-hover:left-4`} />
      <span aria-hidden className={`${c} bottom-2 right-2 rounded-br-[10px] border-b-2 border-r-2 group-hover:bottom-4 group-hover:right-4`} />
      <svg aria-hidden viewBox="0 0 48 48" className="lens-aperture pointer-events-none absolute right-6 top-4 h-10 w-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100 md:right-9 md:top-5">
        <circle cx="24" cy="24" r="21" fill="none" stroke="rgb(252 211 77 / 0.7)" strokeWidth="1.5" />
        {Array.from({ length: 6 }, (_, k) => (
          <path key={k} d="M24 24 L24 5 A19 19 0 0 1 40.5 14.5 Z" fill="none" stroke="rgb(252 211 77 / 0.55)" strokeWidth="1" transform={`rotate(${k * 60} 24 24)`} />
        ))}
        <circle cx="24" cy="24" r="7" fill="#060A10" stroke="rgb(252 211 77 / 0.8)" strokeWidth="1.2" />
      </svg>
    </>
  );
}

const YEARS = /\s*[·•|-]?\s*(\d{4}\s*[-–]\s*\d{4})\s*/;
/** "DAV · KTQT52C1 · 2025 - 2029" -> short code for the one-line top row, and the year range for its own line. */
const splitMeta = (meta: string) => {
  const m = meta.match(YEARS);
  return { code: meta.replace(YEARS, ' ').replace(/\s*[·•]\s*$/, '').trim(), years: m?.[1].replace(/\s*[-–]\s*/, ' - ') };
};

export function LensCards({ lenses }: { lenses: Lens[] }) {
  const shared = lenses.map((l) => splitMeta(l.meta).years).find(Boolean);
  const [active, setActive] = useState<Side | null>(null);
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  // spotlight follows the cursor via CSS variables (no re-render per move)
  const move = (i: number) => (e: React.MouseEvent<HTMLDivElement>) => {
    const el = refs.current[i];
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <>
      <div aria-hidden className="mt-4 h-px bg-white/10 md:mt-6" />
      <div className="mt-4 grid gap-4 md:mt-6 md:grid-cols-2 md:gap-6">
        {lenses.map((lens, i) => {
          const side: Side = i === 0 ? 'A' : 'B';
          const dim = active !== null && active !== side;
          const { code, years = shared } = splitMeta(lens.meta);
          return (
            <Reveal key={lens.index} delay={i * 0.1} className="h-full">
              <div
                ref={(el) => { refs.current[i] = el; }}
                onMouseMove={move(i)}
                onMouseEnter={() => setActive(side)}
                onMouseLeave={() => setActive(null)}
                className={`group lg relative h-full overflow-hidden rounded-[28px] border border-transparent p-6 transition-[transform,border-color,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 md:p-9 ${TONE[side].border} ${dim ? 'opacity-70' : 'opacity-100'}`}
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{ background: `radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), ${TONE[side].glow}, transparent 70%)` }}
                />
                {side === 'A' ? <Analyst /> : <Viewfinder />}
                <div className="relative">
                  <p className="flex items-baseline justify-between gap-4 pr-0 md:pr-16">
                    <span className="shrink-0 whitespace-nowrap ui-label text-[0.6875rem] text-steel-300">{lens.index} <L t={lens.label} /></span>
                    <span className="whitespace-nowrap text-right ui-label text-[0.625rem] text-steel-400">{code}</span>
                  </p>
                  <h3 className="mt-6 font-display font-medium text-4xl text-ice-100 md:text-5xl"><L t={lens.title} /></h3>
                  <p className="mt-1 font-display font-medium text-xl text-steel-300"><L t={lens.sub} /></p>
                  {years && <p className="mt-2 whitespace-nowrap font-sans text-[13px] tabular-nums text-steel-400">{years}</p>}
                  <div className="mt-6 space-y-4">
                    {lens.body.map((p) => (
                      <p key={p.en} className="prose-ice"><L t={p} /></p>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </>
  );
}
