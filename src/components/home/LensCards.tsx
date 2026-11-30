'use client';

import { useRef, useState } from 'react';
import { L } from '@/components/i18n/LanguageProvider';
import { Reveal } from '@/components/Reveal';

type Loc = { vi: string; en: string; ko: string };
export type Lens = { index: string; label: Loc; meta: string; title: Loc; sub: Loc; body: Loc[] };
type Side = 'A' | 'B';

/**
 * Edge-only optics. Every mark sits on the card rim (z-0), never behind the copy (z-10):
 * A gets calibration ticks, B gets viewfinder brackets. Both settle inward on hover.
 */
function RimMarks({ side }: { side: Side }) {
  const base = 'pointer-events-none absolute h-4 w-4 border-sky-400/0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:border-sky-400/50';
  const r = side === 'B' ? ['rounded-tl-[6px]', 'rounded-tr-[6px]', 'rounded-bl-[6px]', 'rounded-br-[6px]'] : ['', '', '', ''];
  return (
    <>
      <span aria-hidden className={`${base} ${r[0]} left-3 top-3 border-l border-t group-hover:left-4 group-hover:top-4`} />
      <span aria-hidden className={`${base} ${r[1]} right-3 top-3 border-r border-t group-hover:right-4 group-hover:top-4`} />
      <span aria-hidden className={`${base} ${r[2]} bottom-3 left-3 border-b border-l group-hover:bottom-4 group-hover:left-4`} />
      <span aria-hidden className={`${base} ${r[3]} bottom-3 right-3 border-b border-r group-hover:bottom-4 group-hover:right-4`} />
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
              className={`group relative flex h-full flex-col rounded-[28px] border border-white/[0.08] bg-[#0B0E15]/75 p-6 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.07)] backdrop-blur-xl transition-[transform,opacity,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-white/[0.14] md:p-9 ${dim ? 'opacity-80' : 'opacity-100'}`}
            >
              {/* 1px rim spotlight: the gradient is masked to the border ring, so it never lights the text zone */}
              <span
                aria-hidden
                className="pointer-events-none absolute -inset-px z-0 rounded-[29px] p-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                  background: 'radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(56, 189, 248, 0.35), rgba(255, 255, 255, 0.06) 45%, transparent 70%)',
                  WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
                  WebkitMaskComposite: 'xor',
                  mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
                }}
              />
              <RimMarks side={side} />
              <div className="relative z-10 flex flex-1 flex-col">
                <p className="flex items-baseline justify-between gap-4">
                  <span className="shrink-0 whitespace-nowrap ui-label text-[0.6875rem] text-slate-300">{lens.index} <L t={lens.label} /></span>
                  <span className="whitespace-nowrap text-right ui-label text-[0.625rem] tabular-nums text-slate-400">{[code, years].filter(Boolean).join(' · ')}</span>
                </p>
                <h3 className="mt-6 font-display font-medium text-4xl text-ice-100 md:text-5xl"><L t={lens.title} /></h3>
                <p className="mt-1.5 font-display text-xl italic text-slate-300"><L t={lens.sub} /></p>
                <p className="mt-5 max-w-[48ch] text-[1rem] leading-relaxed text-slate-200"><L t={DIGEST[side].text} /></p>
                <div aria-hidden className="min-h-7 flex-1" />
                <ul className="flex flex-wrap gap-2 border-t border-white/[0.08] pt-5">
                  {DIGEST[side].pills.map((p) => (
                    <li key={p.en} className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-sans text-[12.5px] text-slate-200 transition-colors duration-300 group-hover:border-white/20"><L t={p} /></li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}
