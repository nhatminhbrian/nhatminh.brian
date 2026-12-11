'use client';

import { ShareButton } from '@/components/ShareButton';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'framer-motion';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import type { ResolvedMedia } from '@/data/types';
import { samplePalette, useRoom } from './AlbumRoom';

type Props = {
  photos: ResolvedMedia[];
  index: number | null;
  onClose: () => void;
  onIndex: (i: number) => void;
  label: string;
  gear?: string;
};

const SWIPE = 80;
const ZOOM = 2.2;
const NEUTRAL = '#141416';
const mono = 'font-sans tabular-nums text-[11px] uppercase tracking-[0.06em]';
const noop = () => () => {};

/**
 * Cinema lightbox, portalled to <body> at z-999 above the header and page HUD.
 * Photo at its intrinsic ratio with a hairline; double-click / Z to zoom 2.2x and pan; H hides the HUD;
 * filmstrip scrubber; the backdrop glows with the frame's colour, N switches to a neutral darkroom grey;
 * arrows, Space slideshow (3.5s), Escape.
 */
export function Lightbox({ photos, index, onClose, onIndex, label, gear }: Props) {
  const reduce = useReducedMotion();
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const room = useRoom();
  const [localNeutral, setLocalNeutral] = useState(false);
  const neutral = room.neutral || localNeutral;
  const setNeutral = useCallback((v: boolean) => { setLocalNeutral(v); room.setNeutral(v); }, [room]);
  const [dir, setDir] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const [hud, setHud] = useState(true);
  const [glow, setGlow] = useState<string | null>(null);
  const open = index !== null;
  if (!open && (playing || zoom)) { setPlaying(false); setZoom(false); }

  const go = useCallback(
    (delta: number) => {
      if (index === null) return;
      setDir(delta);
      setZoom(false);
      onIndex((index + delta + photos.length) % photos.length);
    },
    [index, onIndex, photos.length],
  );
  const jump = (i: number) => { if (index === null || i === index) return; setDir(i > index ? 1 : -1); setZoom(false); onIndex(i); };

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.style.overflow = 'hidden';
    document.documentElement.setAttribute('data-lightbox', '');
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (e.key === 'Escape') { if (zoom) setZoom(false); else onClose(); }
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === ' ') { e.preventDefault(); setPlaying((v) => !v); }
      else if (k === 'h') setHud((v) => !v);
      else if (k === 'n') setNeutral(!neutral);
      else if (k === 'z' || e.key === '+') setZoom((v) => !v);
      else if (e.key === '0') setZoom(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      document.documentElement.removeAttribute('data-lightbox');
      prev?.focus();
    };
  }, [open, go, onClose, zoom, neutral, setNeutral]);

  // slideshow: 3.5s per frame, restarted by any manual navigation (the timer is keyed to the index)
  useEffect(() => {
    if (!playing || index === null || zoom) return;
    const t = window.setTimeout(() => { setDir(1); onIndex((index + 1) % photos.length); }, 3500);
    return () => window.clearTimeout(t);
  }, [playing, index, zoom, onIndex, photos.length]);

  // per-photo ambient glow + keep the active thumbnail in view
  useEffect(() => {
    if (index === null) return;
    let live = true;
    samplePalette(photos[index].src).then((p) => { if (live) setGlow(p?.[0] ?? null); });
    stripRef.current?.querySelector<HTMLElement>(`[data-t="${index}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    return () => { live = false; };
  }, [index, photos, reduce]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -SWIPE || info.velocity.x < -500) go(1);
    else if (info.offset.x > SWIPE || info.velocity.x > 500) go(-1);
  };
  const pan = (e: React.PointerEvent<HTMLElement>) => {
    if (!zoom) return;
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };
  const toggleZoom = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
    setZoom((v) => !v);
  };

  if (!mounted) return null;
  const p = open ? photos[index!] : null;
  const chrome = `transition-opacity duration-300 ${hud ? 'opacity-100' : 'pointer-events-none opacity-0'}`;
  const pill = (on: boolean) => `${mono} inline-flex min-h-11 items-center gap-2 rounded-full px-3 transition-colors ${on ? 'bg-white/15 text-white' : 'text-ice-100/80 hover:text-white'}`;

  return createPortal(
    <AnimatePresence>
      {open && p && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${label} - photo viewer`}
          className="fixed inset-0 z-[999] flex flex-col overflow-hidden"
          style={{ background: neutral ? NEUTRAL : '#05080c' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {/* per-photo ambient glow (off in the neutral darkroom) */}
          <div aria-hidden className="pointer-events-none absolute inset-0 transition-opacity duration-700" style={{ opacity: neutral || !glow ? 0 : 1, background: `radial-gradient(60% 55% at 50% 48%, ${glow ?? '#000'}33, transparent 72%)` }} />

          <div className={`relative z-10 flex h-14 shrink-0 items-center justify-between gap-2 px-3 md:px-6 ${chrome}`}>
            <span aria-live="polite" className={`${mono} tabular-nums text-ice-100/80`}>
              {String(index! + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
            </span>
            <span className={`${mono} hidden truncate px-4 text-ice-100/55 lg:block`}>{label}</span>
            <span className="flex items-center gap-0.5 md:gap-1">
              <button type="button" onClick={() => setZoom((v) => !v)} aria-pressed={zoom} className={pill(zoom)} title="Zoom 2.2x (Z / double-click, 0 resets)">
                {zoom ? '- Zoom' : '+ Zoom'}
              </button>
              <button type="button" onClick={() => setNeutral(!neutral)} aria-pressed={neutral} className={`${pill(neutral)} hidden sm:inline-flex`} title="Neutral darkroom (N)">
                <svg viewBox="0 0 16 16" className="h-3 w-3" aria-hidden><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.3" /><path d="M8 1.5a6.5 6.5 0 0 1 0 13z" fill="currentColor" /></svg>
                Neutral
              </button>
              {photos.length > 1 && (
                <button type="button" onClick={() => setPlaying((v) => !v)} aria-pressed={playing} className={pill(playing)} title="Slideshow (Space)">
                  <svg viewBox="0 0 16 16" className="h-3 w-3" fill="currentColor" aria-hidden>{playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M4 2.5v11l9-5.5z" />}</svg>
                  <span className="hidden sm:inline">{playing ? 'Pause' : 'Slideshow'}</span>
                </button>
              )}
              <ShareButton title={`${label} - ${index! + 1}`} className={pill(false)} labelClassName="sr-only sm:not-sr-only" label="Share" copiedLabel="Copied" />
              <button type="button" onClick={() => setHud(false)} className={`${pill(false)} hidden md:inline-flex`} title="Hide HUD (H)">Hide HUD (H)</button>
              <button ref={closeRef} type="button" onClick={onClose} className={pill(false)} aria-label="Close viewer">
                Close <span aria-hidden className="text-base leading-none">×</span>
              </button>
            </span>
          </div>
          <div aria-hidden className={`relative z-10 h-px w-full bg-white/5 ${chrome}`}>{playing && <span key={index} className="lb-progress block h-px w-full bg-[#38BDF8]" />}</div>

          {/* stage: click the empty backdrop to toggle the HUD */}
          <div className="relative z-0 min-h-0 flex-1" onClick={(e) => { if (e.target === e.currentTarget) setHud((v) => !v); }}>
            <AnimatePresence initial={false} custom={dir} mode="popLayout">
              <motion.div
                key={index}
                custom={dir}
                className="absolute inset-0 flex touch-pan-y items-center justify-center p-3 md:p-8"
                onClick={(e) => { if (e.target === e.currentTarget) setHud((v) => !v); }}
                drag={zoom ? false : 'x'}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.6}
                onDragEnd={onDragEnd}
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir * 80 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: dir * -80 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <div
                  className={`relative overflow-hidden outline outline-1 -outline-offset-1 outline-white/[0.12] ${zoom ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
                  onDoubleClick={toggleZoom}
                  onPointerMove={pan}
                >
                  <Image
                    src={p.src}
                    alt={p.alt}
                    width={p.width}
                    height={p.height}
                    sizes="92vw"
                    placeholder={p.blur ? 'blur' : 'empty'}
                    blurDataURL={p.blur || undefined}
                    priority
                    draggable={false}
                    className="block h-auto max-h-[calc(100dvh-13rem)] w-auto max-w-[92vw] select-none object-contain transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:max-h-[82vh]"
                    style={{ transform: zoom ? `scale(${ZOOM})` : 'scale(1)', transformOrigin: origin }}
                  />
                </div>
              </motion.div>
            </AnimatePresence>

            <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={`absolute left-3 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/30 text-ice-100 backdrop-blur-md transition-colors hover:bg-white hover:text-night-950 md:flex ${chrome}`}>←</button>
            <button type="button" onClick={() => go(1)} aria-label="Next photo" className={`absolute right-3 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/30 text-ice-100 backdrop-blur-md transition-colors hover:bg-white hover:text-night-950 md:flex ${chrome}`}>→</button>
          </div>

          <div className={`relative z-10 shrink-0 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6 ${chrome}`}>
            <div className="flex flex-col gap-1 py-2 sm:flex-row sm:items-baseline sm:justify-between">
              <p className="truncate text-sm text-ice-300">{p.caption || p.alt}</p>
              <p className={`${mono} text-[10px] text-steel-400`}>
                {(p.exif || gear || 'Photo - Nguyễn Nhật Minh').replace(/•/g, '·')} · <span className="md:hidden">Swipe</span><span className="hidden md:inline">← → · Space · Z · N · H</span>
              </p>
            </div>
            {photos.length > 1 && (
              <div ref={stripRef} className="flex gap-1.5 overflow-x-auto pb-1 opacity-40 transition-opacity duration-300 [scrollbar-width:none] hover:opacity-100 focus-within:opacity-100" aria-label="Filmstrip">
                {photos.map((t, i) => (
                  <button
                    key={t.id}
                    type="button"
                    data-t={i}
                    onClick={() => jump(i)}
                    aria-label={`Frame ${i + 1}`}
                    aria-current={i === index}
                    className={`relative h-12 shrink-0 overflow-hidden rounded-[3px] transition-[opacity,outline-color] md:h-14 ${i === index ? 'opacity-100 outline outline-2 outline-[#38BDF8]' : 'opacity-60 hover:opacity-100'}`}
                    style={{ aspectRatio: `${t.width} / ${t.height}` }}
                  >
                    <Image src={t.src} alt="" fill sizes="96px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {!hud && (
            <button type="button" onClick={() => setHud(true)} className={`${mono} absolute right-3 top-3 z-20 min-h-11 rounded-full px-3 text-ice-100/40 transition-colors hover:text-white`}>Show HUD (H)</button>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
