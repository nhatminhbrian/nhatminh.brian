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
      {/* supply & demand: S, D and an export-led shift D', equilibrium E* with projections P*, Q* */}
      <svg aria-hidden viewBox="0 0 360 220" className="pointer-events-none absolute bottom-2 right-2 h-[46%] w-[64%] max-w-[420px] opacity-0 transition-opacity duration-500 group-hover:opacity-100">
        <defs>
          <marker id="sd-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="rgba(56,189,248,0.45)" /></marker>
        </defs>
        <path className="lens-draw" d="M40 196 V18" stroke="rgba(56,189,248,0.35)" strokeWidth="1.2" fill="none" pathLength={1} markerEnd="url(#sd-arrow)" />
        <path className="lens-draw" d="M40 196 H346" stroke="rgba(56,189,248,0.35)" strokeWidth="1.2" fill="none" pathLength={1} markerEnd="url(#sd-arrow)" />
        <text x="26" y="26" className="sd-label">P</text>
        <text x="340" y="214" className="sd-label">Q</text>
        <path className="lens-draw sd-d1" d="M72 182 C150 130 220 80 300 40" stroke="rgba(56,189,248,0.55)" strokeWidth="1.8" fill="none" pathLength={1} />
        <path className="lens-draw sd-d2" d="M72 40 C150 88 220 132 300 182" stroke="rgba(125,211,252,0.55)" strokeWidth="1.8" fill="none" pathLength={1} />
        <path className="sd-fade sd-d3" d="M122 40 C200 88 270 132 350 182" stroke="rgba(56,189,248,0.35)" strokeWidth="1.4" strokeDasharray="4 4" fill="none" />
        <text x="304" y="36" className="sd-tag">S</text>
        <text x="304" y="194" className="sd-tag">D</text>
        <text x="330" y="168" className="sd-tag sd-fade sd-d3">D′</text>
        <path className="sd-fade sd-d4" d="M186 111 H40 M186 111 V196" stroke="rgba(56,189,248,0.4)" strokeWidth="1" strokeDasharray="3 4" fill="none" />
        <text x="12" y="115" className="sd-tag sd-fade sd-d4">P*</text>
        <text x="178" y="212" className="sd-tag sd-fade sd-d4">Q*</text>
        <g className="sd-pop">
          <circle cx="186" cy="111" r="10" fill="none" stroke="#38BDF8" strokeOpacity="0.5" className="sd-ring" />
          <circle cx="186" cy="111" r="4" fill="#38BDF8" style={{ filter: 'drop-shadow(0 0 6px rgb(56 189 248 / 0.9))' }} />
          <text x="196" y="104" className="sd-tag">E*</text>
        </g>
      </svg>
      {/* formula chips pop out around the perimeter, never over the body copy */}
      <span aria-hidden className="lens-chip right-5 top-2.5 delay-75">Y = C + I + G + (X - M)</span>
      <span aria-hidden className="lens-chip bottom-[47%] right-4 hidden delay-150 lg:inline-flex">ln(X<sub>ij</sub>) = β<sub>0</sub> + β<sub>1</sub>ln(GDP<sub>i</sub>) - β<sub>2</sub>ln(Dist<sub>ij</sub>)</span>
      <span aria-hidden className="lens-chip bottom-2.5 left-5 delay-200">∂Y / ∂K &gt; 0 · ΔP* · ΔQ*</span>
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

const YEARS = /\s*[·•|-]?\s*(\d{4}\s*[--]\s*\d{4})\s*/;
/** "DAV · KTQT52C1 · 2025 - 2029" -> short code for the one-line top row, and the year range for its own line. */
const splitMeta = (meta: string) => {
  const m = meta.match(YEARS);
  return { code: meta.replace(YEARS, ' ').replace(/\s*[·•]\s*$/, '').trim(), years: m?.[1].replace(/\s*[--]\s*/, ' - ') };
};

/** One crisp narrative + three focus pills per lens (the long Studio body stays available on /cv and /about copy). */
const DIGEST: Record<Side, { text: Loc; pills: Loc[] }> = {
  A: {
    text: { vi: 'Ngành chính tại Học viện Ngoại giao: đọc tăng trưởng, thương mại và thị trường bằng số liệu và mô hình - để mỗi lập luận đứng vững trước khi trở thành câu chuyện.', en: 'My major at the Diplomatic Academy: reading growth, trade and markets through data and models - so every argument holds before it becomes a story.', ko: '외교아카데미 주전공: 성장·무역·시장을 데이터와 모델로 읽어, 모든 주장이 이야기가 되기 전에 단단히 서도록 합니다.' },
    pills: [
      { vi: 'Tăng trưởng & Thương mại', en: 'Growth & Trade', ko: '성장 · 무역' },
      { vi: 'Phân tích định lượng', en: 'Quantitative analysis', ko: '정량 분석' },
      { vi: 'Kinh tế học Văn hóa', en: 'Cultural economics', ko: '문화경제학' },
    ],
  },
  B: {
    text: { vi: 'Bằng thứ hai chuyên sâu Truyền thông Marketing quốc tế: biến nhận định thành thông điệp thương hiệu và câu chuyện thị giác mà khán giả toàn cầu cảm được.', en: 'A second degree in International Marketing Communications: turning insight into brand messages and visual stories that global audiences can feel.', ko: '국제 마케팅 커뮤니케이션 복수학위: 인사이트를 브랜드 메시지와 세계 관객이 공감하는 시각적 이야기로 바꿉니다.' },
    pills: [
      { vi: 'Định vị thương hiệu', en: 'Brand positioning', ko: '브랜드 포지셔닝' },
      { vi: 'Truyền thông tích hợp (IMC)', en: 'Integrated communications (IMC)', ko: '통합 커뮤니케이션 (IMC)' },
      { vi: 'Kể chuyện thị giác', en: 'Visual storytelling', ko: '시각적 스토리텔링' },
    ],
  },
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
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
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
                className={`group lg relative flex h-full flex-col overflow-hidden rounded-[28px] border border-transparent p-6 transition-[transform,border-color,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 md:p-9 ${TONE[side].border} ${dim ? 'opacity-70' : 'opacity-100'}`}
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{ background: `radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), ${TONE[side].glow}, transparent 70%)` }}
                />
                {side === 'A' ? <Analyst /> : <Viewfinder />}
                <div className="relative z-10 flex flex-1 flex-col">
                  <p className="flex items-baseline justify-between gap-4">
                    <span className="shrink-0 whitespace-nowrap ui-label text-[0.6875rem] text-steel-300">{lens.index} <L t={lens.label} /></span>
                    <span className="whitespace-nowrap text-right ui-label text-[0.625rem] tabular-nums text-steel-400">{[code, years].filter(Boolean).join(' · ')}</span>
                  </p>
                  <h3 className="mt-6 font-display font-medium text-4xl text-ice-100 md:text-5xl"><L t={lens.title} /></h3>
                  <p className="mt-1 font-display font-medium text-xl text-steel-300"><L t={lens.sub} /></p>
                  <p className="mt-5 max-w-[48ch] text-[1rem] leading-relaxed text-slate-200"><L t={DIGEST[side].text} /></p>
                  <div aria-hidden className="min-h-8 flex-1" />
                  <ul className="flex flex-wrap gap-2 border-t border-white/10 pt-5">
                    {DIGEST[side].pills.map((p) => (
                      <li key={p.en} className="rounded-full border border-white/12 bg-white/[0.03] px-3 py-1.5 font-sans text-[12.5px] text-ice-100/85"><L t={p} /></li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </>
  );
}
