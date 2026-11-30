'use client';

import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion, useScroll } from 'framer-motion';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { setAmbient } from '@/lib/ambientTheme';
import type { ResolvedMedia } from '@/data/types';
import { useLocale } from '@/components/i18n/LanguageProvider';
import { pickLang, type Localized } from '@/i18n/pick';

/** Localized text with VI fallback. */
export function Lx({ v }: { v: Localized }) {
  const { locale } = useLocale();
  return <>{pickLang(v, locale)}</>;
}

type Captioned = ResolvedMedia & { caption?: string };

function Figure({ m }: { m: Captioned }) {
  return (
    <figure className="essay-figure">
      <div className="print relative overflow-hidden rounded-sm" style={{ aspectRatio: `${m.width} / ${m.height}` }}>
        <Image src={m.src} alt={m.alt} fill sizes="(min-width: 1024px) 56rem, 100vw" className="object-cover" placeholder={m.blur ? 'blur' : 'empty'} blurDataURL={m.blur || undefined} />
      </div>
      {m.caption && <figcaption>{m.caption}</figcaption>}
    </figure>
  );
}

/** Longform body: paragraphs split on blank lines, Newsreader at reading size; photos interleaved evenly. */
export function EssayBody({ body, fallback, photos = [], dropCap = true }: { body?: Localized; fallback: Localized; photos?: Captioned[]; dropCap?: boolean }) {
  const { locale } = useLocale();
  const text = body ? pickLang(body, locale) : '';
  if (!text) {
    return (
      <>
        <p className="font-display text-xl leading-relaxed text-steel-300">{pickLang(fallback, locale)}</p>
        {photos.map((m) => <Figure key={m.id} m={m} />)}
      </>
    );
  }
  const paras = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const every = photos.length ? Math.max(2, Math.ceil(paras.length / (photos.length + 1))) : Infinity;
  let used = 0;
  return (
    <div className={`essay-body${dropCap ? '' : ' no-dropcap'}`}>
      {paras.map((p, i) => {
        const fig = (i + 1) % every === 0 && used < photos.length ? photos[used++] : null;
        return (
          <span key={i} className="contents">
            <p>{p}</p>
            {fig && <Figure m={fig} />}
          </span>
        );
      })}
      {photos.slice(used).map((m) => <Figure key={m.id} m={m} />)}
    </div>
  );
}

/** One-click APA citation copy with a small toast. */
export function CopyCitation({ text }: { text: string }) {
  const { locale } = useLocale();
  const [done, setDone] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(text).then(() => { setDone(true); window.setTimeout(() => setDone(false), 1800); }).catch(() => {});
  };
  return (
    <>
      <button onClick={copy} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/15 px-5 text-[13px] text-ice-100 transition-colors hover:border-white/35">
        {pickLang({ vi: 'Sao chép trích dẫn (APA)', en: 'Copy Citation (APA)', ko: '인용 복사 (APA)' }, locale)}
      </button>
      <AnimatePresence>
        {done && (
          <motion.p
            role="status"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 z-50 -translate-x-1/2 rounded-full border border-white/10 bg-night-900/90 px-4 py-2 text-[13px] text-ice-100 backdrop-blur-xl"
          >
            {pickLang({ vi: 'Đã sao chép trích dẫn', en: 'Citation copied', ko: '인용이 복사되었습니다' }, locale)}
          </motion.p>
        )}
      </AnimatePresence>
    </>
  );
}

/** 1.5px reading-progress hairline along the very top edge of the viewport. */
export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const reduce = useReducedMotion();
  return <motion.div aria-hidden className="fixed inset-x-0 top-0 z-[70] h-[1.5px] origin-left bg-[#38BDF8]" style={{ scaleX: reduce ? 1 : scrollYProgress }} />;
}

type Plate = ResolvedMedia & { caption?: string; plateNumber?: string; layout?: 'wide' | 'portrait'; after?: number };

/** Numbered magazine plate: FIG. 01 - SÂN TẬP HÒA LẠC. */
function MagPlate({ m, n }: { m: Plate; n: number }) {
  const portrait = m.layout === 'portrait' || m.height > m.width;
  return (
    <figure className={`mag-plate ${portrait ? 'mag-plate-portrait' : ''}`}>
      <div className="relative overflow-hidden outline outline-1 -outline-offset-1 outline-white/10" style={{ aspectRatio: `${m.width} / ${m.height}` }}>
        <Image src={m.src} alt={m.alt} fill sizes={portrait ? '(min-width: 768px) 28rem, 100vw' : '(min-width: 1024px) 60rem, 100vw'} className="object-cover" placeholder={m.blur ? 'blur' : 'empty'} blurDataURL={m.blur || undefined} />
      </div>
      <figcaption>Fig. {m.plateNumber || String(n).padStart(2, '0')}{m.caption ? ` - ${m.caption}` : ''}</figcaption>
    </figure>
  );
}

const BREAK = /^[*\s·]{3,}$/;
const HOLA_QUOTES: Localized[] = [
  { vi: 'Kỷ luật là sản phẩm phụ. Thứ thật sự được tạo ra là ký ức chung.', en: 'Discipline is a by-product. What is truly made here is shared memory.', ko: '규율은 부산물이다. 정말로 만들어지는 것은 함께한 기억이다.' },
  { vi: 'Có lẽ tình yêu không bắt đầu từ những khoảnh khắc dễ chịu.', en: 'Perhaps love does not begin in the comfortable moments.', ko: '어쩌면 사랑은 편안한 순간에서 시작되지 않는지도 모른다.' },
];
const HOLA_TURNS = ['Đêm lửa trại', 'Sáng ngày cuối'];

/**
 * Print-grade magazine body: upright Newsreader at a 64ch measure, 3-line drop cap, `* * *` section breaks
 * (a line with only asterisks in Studio), wide pull-quotes and numbered plates spaced through the text, and
 * a closing sign-off square.
 */
export function MagazineBody({ slug, body, fallback, pullQuotes, plates }: { slug: string; body?: Localized; fallback: Localized; pullQuotes: Localized[]; plates: Plate[] }) {
  const { locale } = useLocale();
  const text = body ? pickLang(body, locale) : '';
  if (!text) return <p className="font-display text-xl leading-relaxed text-steel-300">{pickLang(fallback, locale)}</p>;

  let blocks = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const hasBreaks = blocks.some((b) => BREAK.test(b));
  if (!hasBreaks && slug === 'hola') blocks = blocks.flatMap((b, i) => (i > 0 && HOLA_TURNS.some((t) => b.startsWith(t)) ? ['* * *', b] : [b]));
  const quotes = pullQuotes.length ? pullQuotes : slug === 'hola' ? HOLA_QUOTES : [];

  const paraIdx = blocks.map((b, i) => (BREAK.test(b) ? -1 : i)).filter((i) => i >= 0);
  const n = paraIdx.length;
  // after which paragraph (1-based count) each quote / plate lands; never right after a break or at the very end
  const slots = (k: number, offset: number) => Array.from({ length: k }, (_, j) => Math.max(2, Math.min(n - 2, Math.round(((j + 1) * n) / (k + 1) + offset))));
  const qAt = new Map<number, Localized>();
  slots(quotes.length, 0.5).forEach((at, j) => qAt.set(at, quotes[j]));
  const pAt = new Map<number, Plate[]>();
  const auto = plates.filter((p) => p.after == null);
  slots(auto.length, -1).forEach((at, j) => pAt.set(at, [...(pAt.get(at) ?? []), auto[j]]));
  plates.filter((p) => p.after != null).forEach((p) => pAt.set(p.after!, [...(pAt.get(p.after!) ?? []), p]));

  let count = 0, fig = 0;
  return (
    <div className="mag-body">
      {blocks.map((b, i) => {
        if (BREAK.test(b)) return <p key={i} aria-hidden className="mag-break">*&nbsp;&nbsp;&nbsp;*&nbsp;&nbsp;&nbsp;*</p>;
        count++;
        const last = count === n;
        const q = qAt.get(count);
        const ps = pAt.get(count) ?? [];
        return (
          <span key={i} className="contents">
            <p className={count === 1 ? 'mag-lead' : undefined}>{b}{last && <span aria-label="End" className="mag-end"> ∎</span>}</p>
            {ps.map((m) => <MagPlate key={m.id} m={m} n={++fig} />)}
            {q && !last && <blockquote className="mag-pull"><p>{pickLang(q, locale)}</p></blockquote>}
          </span>
        );
      })}
    </div>
  );
}

/** Colophon after the sign-off: where the piece first ran, and a door to the photo archive. */
export function Colophon({ publication, issue, date }: { publication?: string; issue?: string; date?: string }) {
  const { locale } = useLocale();
  const where = [publication, issue].filter(Boolean).join(' - ');
  return (
    <aside className="mag-colophon" aria-label="Colophon">
      {where && (
        <p>
          {pickLang({ vi: 'Đăng lần đầu trên', en: 'First published in', ko: '최초 게재' }, locale)} <em>{where}</em>{date ? `, ${pickLang({ vi: 'tháng', en: '', ko: '' }, locale)} ${date}`.replace(/\s+/g, ' ') : ''}.
        </p>
      )}
      <p className="mt-2">{pickLang({ vi: 'Ảnh và chữ: Nguyễn Nhật Minh.', en: 'Words and photographs: Nguyen Nhat Minh.', ko: '글과 사진: 응우옌 녓 민.' }, locale)}</p>
      <Link href="/gallery" className="mt-5 inline-flex min-h-11 items-center gap-2 font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[11px] uppercase tracking-[0.14em] text-ice-100 underline-offset-4 hover:underline">
        {pickLang({ vi: 'Xem kho ảnh liên quan', en: 'Explore the photo archive', ko: '관련 사진 아카이브 보기' }, locale)} →
      </Link>
    </aside>
  );
}

/** Reading mode: the WebGL backdrop is dimmed to ~22% on essay pages; the toggle takes it to a near-solid page. */
export function ReadingMode() {
  const { locale } = useLocale();
  const [on, setOn] = useState(false);
  useEffect(() => {
    setAmbient({ gain: on ? 0.04 : 0.22 });
    document.documentElement.toggleAttribute('data-reading', on);
    return () => { setAmbient(null); document.documentElement.removeAttribute('data-reading'); };
  }, [on]);
  return (
    <button type="button" aria-pressed={on} onClick={() => setOn((v) => !v)} className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-3.5 font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[11px] uppercase tracking-[0.12em] transition-colors md:min-h-9 ${on ? 'border-white/50 text-white' : 'border-white/15 text-ice-100/75 hover:text-white'}`}>
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.3" /><path d="M8 1.5a6.5 6.5 0 0 1 0 13z" fill="currentColor" /></svg>
      {pickLang({ vi: 'Chế độ đọc', en: 'Reading mode', ko: '읽기 모드' }, locale)}
    </button>
  );
}
