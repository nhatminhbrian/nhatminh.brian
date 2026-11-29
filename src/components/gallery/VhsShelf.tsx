'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from '@/components/i18n/LanguageProvider';
import type { ResolvedMedia } from '@/data/types';

export type ShelfFolder = {
  id: string;
  /** defaults to /gallery/<id> */
  href?: string;
  title: { vi: string; en?: string; ko?: string };
  partner: { vi: string; en?: string; ko?: string };
  year: number;
  date: string;
  count: number;
  cover: ResolvedMedia;
  featured?: boolean;
  gear?: string;
  curator?: { context?: { vi?: string; en?: string; ko?: string }; intent?: { vi?: string; en?: string; ko?: string }; role?: { vi?: string; en?: string; ko?: string } };
};

const P = 1400;
const UI = {
  vi: { left: 'KÝ ỨC', right: 'LƯU TRỮ', open: 'MỞ', close: 'ĐÓNG', frames: 'KHUNG HÌNH', sheet: 'Mở toàn bộ ảnh', context: 'Bối cảnh', intent: 'Ý đồ thị giác', role: 'Vai trò', year: 'Năm', partner: 'Đối tác', camera: 'Máy ảnh', prev: 'Cuộn băng trước', next: 'Cuộn băng sau', ruler: 'Dòng thời gian 2022 - 2026', hint: 'Kéo, cuộn hoặc dùng phím ← →' },
  en: { left: 'MEMORY', right: 'ARCHIVE', open: 'OPEN', close: 'CLOSE', frames: 'FRAMES', sheet: 'Open contact sheet', context: 'Context', intent: 'Visual intent', role: 'Role', year: 'Year', partner: 'Partner', camera: 'Camera', prev: 'Previous tape', next: 'Next tape', ruler: 'Timeline 2022 - 2026', hint: 'Drag, scroll or use ← → keys' },
  ko: { left: '기억', right: '기록', open: '열기', close: '닫기', frames: '프레임', sheet: '전체 사진 보기', context: '배경', intent: '시각적 의도', role: '역할', year: '연도', partner: '파트너', camera: '카메라', prev: '이전 테이프', next: '다음 테이프', ruler: '타임라인 2022 - 2026', hint: '드래그, 스크롤 또는 ← → 키' },
} as const;

const B = (r: number) => (Math.abs(r) < 1 ? (r + Math.sin(Math.PI * r) / Math.PI) / 2 : Math.sign(r) * 0.5);
const pick = (v: { vi?: string; en?: string; ko?: string } | undefined, l: 'vi' | 'en' | 'ko') => (v ? v[l] || v.vi || v.en || '' : '');
const yearPos = (date: string, year: number) => {
  const [y, m] = (date || `${year}-06`).split('-').map(Number);
  return Math.max(0, Math.min(1, ((y || year) + ((m || 6) - 1) / 12 - 2022) / 4));
};

/**
 * 3D curved VHS archive shelf: 3 looped copies of every folder on a bowl arc.
 * Geometry follows the spec: ws = H*142/840, d = H*474/900, gap = H*0.035, U = H*1.3 (1.05 mobile),
 * opening gap F(r) and perspective falloff scl(u) = 1/(1+(|u|/U)^1.6) integrated into XS.
 * Transforms are written straight to the DOM from one rAF loop; React only re-renders when the centred tape changes.
 */
export function VhsShelf({ folders }: { folders: ShelfFolder[] }) {
  const { locale } = useLocale();
  const ui = UI[locale];
  const N = folders.length;
  const tapes = useMemo(() => [...folders, ...folders, ...folders], [folders]);
  const start = useMemo(() => {
    const f = folders.findIndex((x) => x.featured);
    return N + (f >= 0 ? f : 0);
  }, [folders, N]);

  const stageRef = useRef<HTMLDivElement>(null);
  const tapeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cursorRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const st = useRef({ s: start, T: start, drag: false, lastX: 0, moved: 0, hover: -1, tx: 0, ty: 0, mx: 0, my: 0, onCover: false });
  const [centerJ, setCenterJ] = useState(start);
  const active = ((centerJ % Math.max(1, N)) + N) % Math.max(1, N);
  const router = useRouter();
  const hrefOf = (f: ShelfFolder) => f.href ?? `/gallery/${f.id}`;

  const go = useCallback((d: number) => { st.current.T = Math.round(st.current.T) + d; }, []);
  const centerOn = useCallback((j: number) => { st.current.T = j; }, []);

  useEffect(() => {
    if (!N) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, last = performance.now();
    let geo = { H: 0, ws: 0, d: 0, gap: 0, U: 0, XS: new Float32Array(0), step: 1, max: 0 };

    const measure = () => {
      const mobile = window.innerWidth <= 767;
      const H = mobile ? Math.min(window.innerWidth * 0.68, window.innerHeight * 0.4) : Math.min(window.innerHeight * 0.47, window.innerWidth * 0.33);
      const ws = (H * 142) / 840, d = (H * 474) / 900, gap = H * 0.035, U = H * (mobile ? 1.05 : 1.3);
      // integral of scl(u) from 0..max, so outer spines pack tighter
      const max = (N * 3) * (ws + gap) + d, step = 2, n = Math.ceil(max / step) + 2;
      const XS = new Float32Array(n);
      for (let i = 1; i < n; i++) { const u = (i - 0.5) * step; XS[i] = XS[i - 1] + step / (1 + Math.pow(u / U, 1.6)); }
      geo = { H, ws, d, gap, U, XS, step, max };
      stageRef.current?.style.setProperty('--H', `${H}px`);
      stageRef.current?.style.setProperty('--ws', `${ws}px`);
      stageRef.current?.style.setProperty('--d', `${d}px`);
    };
    const xs = (u: number) => {
      const a = Math.abs(u) / geo.step, i = Math.min(geo.XS.length - 2, Math.floor(a)), f = a - i;
      return Math.sign(u) * (geo.XS[i] + (geo.XS[i + 1] - geo.XS[i]) * f);
    };
    measure();

    let shown = -1;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const S = st.current;
      // keep the playhead in the middle copy so the loop wraps seamlessly
      if (!S.drag && S.T >= 2 * N) { S.T -= N; S.s -= N; }
      if (!S.drag && S.T < N) { S.T += N; S.s += N; }
      const k = S.drag ? 18 : 5.2;
      S.s = reduce ? S.T : S.s + (S.T - S.s) * (1 - Math.exp(-k * dt));
      S.tx += (S.mx - S.tx) * (1 - Math.exp(-8 * dt));
      S.ty += (S.my - S.ty) * (1 - Math.exp(-8 * dt));
      const { H, ws, d, gap, U } = geo;
      for (let j = 0; j < tapes.length; j++) {
        const el = tapeRefs.current[j];
        if (!el) continue;
        const r = j - S.s;
        if (Math.abs(r) > 14) { el.style.visibility = 'hidden'; continue; }
        el.style.visibility = '';
        const u = r * (ws + gap) + (d - ws + 1.4 * gap) * B(r);
        const scl = 1 / (1 + Math.pow(Math.abs(u) / U, 1.6));
        const x = xs(u);
        const turn = Math.max(0, 1 - Math.abs(r)); // 1 at centre: cover faces the viewer
        const ease = turn * turn * (3 - 2 * turn);
        const fan = -Math.sign(u) * 34 * (1 - scl) * (1 - ease);
        const y = H * 0.07 * (1 - scl) - (S.hover === j && turn < 0.5 ? H * 0.03 : 0);
        const tilt = ease > 0.9 ? ` rotateX(${(-S.ty * 6).toFixed(2)}deg) rotateY(${(S.tx * 8).toFixed(2)}deg)` : '';
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scl.toFixed(4)})${tilt} rotateY(${(fan - 90 * ease).toFixed(2)}deg)`;
        el.style.setProperty('--shade', (0.82 * (1 - scl)).toFixed(3));
        el.style.zIndex = String(1000 - Math.round(Math.abs(r) * 10));
      }
      const cj = Math.round(S.s);
      if (cj !== shown) { shown = cj; setCenterJ(cj); }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const onVis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', measure);
    return () => { cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('resize', measure); };
  }, [N, tapes]);

  // magnetic ring cursor (fine pointers): its own light rAF so the shelf loop stays lean
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches) return;
    const el = cursorRef.current, stage = stageRef.current;
    if (!el || !stage) return;
    let raf = 0, x = 0, y = 0, tx = 0, ty = 0, inside = false;
    const move = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY;
      const r = stage.getBoundingClientRect();
      inside = tx >= r.left && tx <= r.right && ty >= r.top && ty <= r.bottom;
      st.current.mx = inside ? ((tx - r.left) / r.width - 0.5) * 2 : 0;
      st.current.my = inside ? ((ty - r.top) / r.height - 0.5) * 2 : 0;
      const cover = (e.target as HTMLElement).closest?.('[data-center="1"]');
      st.current.onCover = !!cover;
    };
    const loop = () => {
      x += (tx - x) * 0.22; y += (ty - y) * 0.22;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      el.dataset.on = inside ? '1' : '0';
      el.dataset.cover = st.current.onCover ? '1' : '0';
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); };
  }, []);

  // input: drag / touch, wheel with snap, keys
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !N) return;
    const S = st.current;
    let wheelT = 0;
    const down = (e: PointerEvent) => { S.drag = true; S.lastX = e.clientX; S.moved = 0; stage.setPointerCapture?.(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (!S.drag) return;
      const dx = e.clientX - S.lastX; S.lastX = e.clientX; S.moved += Math.abs(dx);
      const H = parseFloat(getComputedStyle(stage).getPropertyValue('--H')) || 400;
      S.T -= dx / ((H * 142) / 840 + H * 0.035) / 1.6;
    };
    const up = () => { if (!S.drag) return; S.drag = false; S.T = Math.round(S.T); };
    const wheel = (e: WheelEvent) => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(d) < 2) return;
      e.preventDefault();
      S.T += d / 220;
      window.clearTimeout(wheelT);
      wheelT = window.setTimeout(() => { S.T = Math.round(S.T); }, 140);
    };
    stage.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerup', up);
    stage.addEventListener('wheel', wheel, { passive: false });
    return () => {
      stage.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      stage.removeEventListener('wheel', wheel);
    };
  }, [N]);

  const openActive = useCallback(() => {
    const j = Math.round(st.current.s);
    router.push(hrefOf(folders[((j % N) + N) % N]));
  }, [N, folders, router]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'Enter') { e.preventDefault(); openActive(); }
  };

  const onTapeClick = (j: number) => {
    if (st.current.moved > 6) return; // was a drag
    if (centerJ === j) openActive();
    else centerOn(j);
  };

  const jumpToRuler = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const p = (e.clientX - r.left) / r.width;
    let best = 0, bd = 9;
    folders.forEach((f, i) => { const dd = Math.abs(yearPos(f.date, f.year) - p); if (dd < bd) { bd = dd; best = i; } });
    const cur = Math.round(st.current.T), base = cur - (((cur % N) + N) % N);
    st.current.T = base + best;
  };

  if (!N) return null;
  const f = folders[active];

  return (
    <section className="vhs relative -mx-[var(--gutter)] overflow-hidden pb-10 pt-6" aria-label="Visual archive shelf">
      <div aria-hidden className="vhs-kanji vhs-kanji-l">{ui.left}</div>
      <div aria-hidden className="vhs-kanji vhs-kanji-r">{ui.right}</div>

      <p className="relative mx-auto px-[var(--gutter)] pb-2 text-right font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[10px] uppercase tracking-[0.14em] text-steel-400">CANON EOS 6D // RAW</p>

      <div
        ref={stageRef}
        tabIndex={0}
        role="listbox"
        aria-label={ui.hint}
        aria-activedescendant={`tape-${active}`}
        onKeyDown={onKey}
        className="vhs-stage relative mx-auto h-[calc(var(--H,420px)*1.32)] cursor-grab select-none outline-none [touch-action:pan-y] focus-visible:ring-1 focus-visible:ring-[#38BDF8]/40 active:cursor-grabbing"
        style={{ perspective: `${P}px` }}
      >
        <div aria-hidden className="vhs-floor" />
        <div className="absolute left-1/2 top-[8%] h-0 w-0 [transform-style:preserve-3d]">
          {tapes.map((t, j) => {
            const center = j === centerJ;
            return (
              <div
                key={j}
                ref={(el) => { tapeRefs.current[j] = el; }}
                id={j >= N && j < 2 * N ? `tape-${j - N}` : undefined}
                role="option"
                aria-selected={center}
                aria-label={`${pick(t.title, locale)} - ${t.year}`}
                data-center={center ? '1' : '0'}
                onClick={() => onTapeClick(j)}
                onPointerEnter={() => { st.current.hover = j; }}
                onPointerLeave={() => { if (st.current.hover === j) st.current.hover = -1; }}
                className="tape absolute left-[calc(var(--ws)/-2)] top-0 h-[var(--H)] w-[var(--ws)] [transform-style:preserve-3d] will-change-transform"
              >
                <div className="sp">
                  <span className="sp-thumb"><Image src={t.cover.src} alt="" fill sizes="40px" quality={50} className="object-cover" /></span>
                  <span className="sp-title">{pick(t.title, locale)}</span>
                  <span className="sp-vol">VOL. {String((j % N) + 1).padStart(2, '0')}</span>
                  <span className="sp-badge">ARCH-6D</span>
                </div>
                <div className="cv">
                  <span className="cv-head"><span>NHAT MINH BRIAN - VISUAL ARCHIVE</span><span className="cv-badge">VHS / RAW</span></span>
                  <span className="cv-art"><Image src={t.cover.src} alt={t.cover.alt} fill sizes="(min-width: 768px) 30vw, 60vw" className="object-cover" /></span>
                  <span className="cv-bars" aria-hidden><i /><i /><i /><i /><i /></span>
                </div>
              </div>
            );
          })}
        </div>
        <div ref={ringRef} aria-hidden className="vhs-ring" />
      </div>

      {/* caption + arrows */}
      <div className="relative mx-auto mt-2 flex max-w-3xl items-center justify-between gap-4 px-[var(--gutter)]">
        <button type="button" onClick={() => go(-1)} aria-label={ui.prev} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/10 text-ice-100 transition-colors hover:border-[#38BDF8]/60">←</button>
        <div className="min-w-0 flex-1 overflow-hidden text-center" aria-live="polite">
          <div key={f.id} className="vhs-cap">
            <Link href={hrefOf(f)} className="display block truncate text-[clamp(1.4rem,3vw,2.2rem)] text-ice-100 underline-offset-[0.18em] hover:underline">{pick(f.title, locale)}</Link>
            <p className="mt-1 truncate text-sm text-steel-300">{pick(f.partner, locale)}</p>
            <span aria-hidden className="mx-auto mt-3 block h-px w-[18px] bg-[#38BDF8]" />
            <p className="mt-3 font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[11px] uppercase tracking-[0.14em] text-steel-400">{f.year} - {f.count} {ui.frames}</p>
          </div>
        </div>
        <button type="button" onClick={() => go(1)} aria-label={ui.next} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/10 text-ice-100 transition-colors hover:border-[#38BDF8]/60">→</button>
      </div>

      {/* timeline ruler 2022 - 2026 */}
      <div className="mx-auto mt-10 max-w-4xl px-[var(--gutter)]">
        <div role="slider" aria-label={ui.ruler} aria-valuemin={2022} aria-valuemax={2026} aria-valuenow={f.year} tabIndex={-1} onClick={jumpToRuler} className="vhs-ruler relative h-10 cursor-pointer">
          {Array.from({ length: 49 }, (_, i) => (
            <span key={i} aria-hidden className={`absolute bottom-0 w-px bg-white/20 ${i % 12 === 0 ? 'h-4 bg-white/45' : i % 6 === 0 ? 'h-2.5' : 'h-1.5'}`} style={{ left: `${(i / 48) * 100}%` }} />
          ))}
          {[2022, 2023, 2024, 2025, 2026].map((y, i) => (
            <span key={y} className="absolute top-0 -translate-x-1/2 font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[10px] text-steel-400" style={{ left: `${(i / 4) * 100}%` }}>{y}</span>
          ))}
          <span aria-hidden className="vhs-dot" style={{ left: `${yearPos(f.date, f.year) * 100}%` }} />
        </div>
      </div>

      <div ref={cursorRef} aria-hidden className="vhs-cursor"><span>{ui.open}</span></div>

    </section>
  );
}
