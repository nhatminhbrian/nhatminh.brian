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
/** Caption convention for Studio: "vi | en | ko" (any missing part falls back to the first). */
const capFor = (c: string | undefined, locale: 'vi' | 'en' | 'ko') => {
  if (!c) return '';
  const parts = c.split(/\s+\|\s+/);
  return parts[{ vi: 0, en: 1, ko: 2 }[locale]] || parts[0];
};

/** Numbered plate at its native ratio; clicking opens the lightbox (PortfolioLightbox reads data-lb). */
function MagPlate({ m, n, className = '', sizes = '(min-width: 1024px) 64rem, 100vw' }: { m: Plate; n: number; className?: string; sizes?: string }) {
  const { locale } = useLocale();
  const cap = capFor(m.caption, locale);
  return (
    <figure className={`mag-fig ${className}`}>
      <div
        data-lb={m.src} data-lb-id={m.id} data-lb-alt={cap || m.alt} data-lb-w={m.width} data-lb-h={m.height}
        role="button" tabIndex={0} aria-label={`Fig. ${n}${cap ? ` - ${cap}` : ''}`}
        className="relative cursor-zoom-in overflow-hidden outline outline-1 -outline-offset-1 outline-black/10"
        style={{ aspectRatio: `${m.width} / ${m.height}` }}
      >
        <Image src={m.src} alt={cap || m.alt} fill sizes={sizes} className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.015]" placeholder={m.blur ? 'blur' : 'empty'} blurDataURL={m.blur || undefined} />
      </div>
      <figcaption>Fig. {m.plateNumber || String(n).padStart(2, '0')}{cap ? ` - ${cap}` : ''}</figcaption>
    </figure>
  );
}

const BREAK = /^[*\s·]{3,}$/;
/** Studio body supports **bold lead-ins** and *italic quotes*, like the print layout. */
function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((t, i) =>
    t.startsWith('**') ? <strong key={i}>{t.slice(2, -2)}</strong> : t.startsWith('*') && t.length > 2 ? <em key={i}>{t.slice(1, -1)}</em> : t,
  );
}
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
type Seg =
  | { kind: 'p'; text: string; lead: boolean; last: boolean }
  | { kind: 'break' }
  | { kind: 'quote'; q: Localized }
  | { kind: 'plates'; layout: Layout; plates: Plate[]; first: number };
type Layout = 'wide' | 'split' | 'diptych' | 'breather' | 'stagger' | 'close';
/** Spread rhythm, cycled by plate order: two-up layouts consume the next plate too. */
const RHYTHM: Layout[] = ['wide', 'split', 'diptych', 'breather', 'stagger', 'close'];

/**
 * Print-grade magazine body. Paragraphs keep a 62ch measure; plates move through five spread rhythms
 * (wide lead, text + plate split, diptych, full-width breather, staggered pair, intimate close) and
 * collapse to one column on phones. Supports `* * *` breaks, **bold lead-ins**, *italics*, pull-quotes, ∎.
 */
export function MagazineBody({ slug, body, fallback, pullQuotes, plates }: { slug: string; body?: Localized; fallback: Localized; pullQuotes: Localized[]; plates: Plate[] }) {
  const { locale } = useLocale();
  const text = body ? pickLang(body, locale) : '';
  if (!text) return <p className="font-display text-xl leading-relaxed text-steel-300">{pickLang(fallback, locale)}</p>;

  let blocks = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  if (!blocks.some((b) => BREAK.test(b)) && slug === 'hola') blocks = blocks.flatMap((b, i) => (i > 0 && HOLA_TURNS.some((t) => b.replace(/^\*+/, '').startsWith(t)) ? ['* * *', b] : [b]));
  const quotes = pullQuotes.length ? pullQuotes : slug === 'hola' ? HOLA_QUOTES : [];
  const n = blocks.filter((b) => !BREAK.test(b)).length;

  const slots = (k: number, offset: number) => Array.from({ length: k }, (_, j) => Math.max(2, Math.min(n - 2, Math.round(((j + 1) * n) / (k + 1) + offset))));
  const qAt = new Map<number, Localized>();
  slots(quotes.length, 0.5).forEach((at, j) => qAt.set(at, quotes[j]));
  // plate queue in reading order, each with the paragraph it follows
  const auto = plates.filter((p) => p.after == null);
  const autoAt = slots(auto.length, -1);
  const queue = [...plates.filter((p) => p.after != null).map((p) => ({ p, at: Math.min(n - 1, p.after!) })), ...auto.map((p, j) => ({ p, at: autoAt[j] }))].sort((x, y) => x.at - y.at);

  // build segments
  const segs: Seg[] = [];
  let count = 0, ord = 0, fig = 0;
  const taken = new Set<number>();
  for (const b of blocks) {
    if (BREAK.test(b)) { segs.push({ kind: 'break' }); continue; }
    count++;
    segs.push({ kind: 'p', text: b, lead: count === 1, last: count === n });
    queue.forEach((it, qi) => {
      if (it.at !== count || taken.has(qi)) return;
      taken.add(qi);
      let layout = RHYTHM[ord % RHYTHM.length];
      const group = [it.p];
      if (layout === 'diptych' || layout === 'stagger') {
        const nx = queue.findIndex((o, oi) => oi > qi && !taken.has(oi));
        if (nx >= 0) { taken.add(nx); group.push(queue[nx].p); ord++; } else layout = 'wide';
      }
      ord++;
      segs.push({ kind: 'plates', layout, plates: group, first: fig + 1 });
      fig += group.length;
    });
    const q = qAt.get(count);
    if (q && count !== n) segs.push({ kind: 'quote', q });
  }

  const para = (sg: Extract<Seg, { kind: 'p' }>, k: number) => (
    <p key={k} className={`mag-p ${sg.lead ? 'mag-lead' : ''}`}>{inline(sg.text)}{sg.last && <span aria-label="End" className="mag-end"> ∎</span>}</p>
  );

  const out: React.ReactNode[] = [];
  for (let k = 0; k < segs.length; k++) {
    const sg = segs[k];
    if (sg.kind === 'p') out.push(para(sg, k));
    else if (sg.kind === 'break') out.push(<p key={k} aria-hidden className="mag-break">*&nbsp;&nbsp;&nbsp;*&nbsp;&nbsp;&nbsp;*</p>);
    else if (sg.kind === 'quote') out.push(<blockquote key={k} className="mag-pull"><p>{pickLang(sg.q, locale)}</p></blockquote>);
    else {
      const [a, b] = sg.plates;
      if (sg.layout === 'split') {
        // the plate sits beside the text run that follows it
        const side: React.ReactNode[] = [];
        while (segs[k + 1]?.kind === 'p' && side.length < 3) { k++; side.push(para(segs[k] as Extract<Seg, { kind: 'p' }>, k)); }
        out.push(
          <div key={`s${k}`} className="mag-spread mag-split">
            <div className="mag-split-text">{side}</div>
            <MagPlate m={a} n={sg.first} className="lg:mt-16" sizes="(min-width: 1024px) 36rem, 100vw" />
          </div>,
        );
      } else if (sg.layout === 'diptych' && b) {
        out.push(
          <div key={`d${k}`} className="mag-spread mag-diptych">
            <MagPlate m={a} n={sg.first} sizes="(min-width: 768px) 32rem, 100vw" />
            <MagPlate m={b} n={sg.first + 1} sizes="(min-width: 768px) 32rem, 100vw" className="md:mt-20" />
          </div>,
        );
      } else if (sg.layout === 'stagger' && b) {
        out.push(
          <div key={`t${k}`} className="mag-spread mag-stagger">
            <MagPlate m={a} n={sg.first} className="lg:col-span-7" sizes="(min-width: 1024px) 42rem, 100vw" />
            <MagPlate m={b} n={sg.first + 1} className="lg:col-span-5 lg:mt-16" sizes="(min-width: 1024px) 30rem, 100vw" />
          </div>,
        );
      } else {
        const cls = sg.layout === 'breather' ? 'mag-breather' : sg.layout === 'close' ? 'mag-close' : 'mag-wide';
        out.push(<div key={`w${k}`} className={`mag-spread ${cls}`}>{sg.plates.map((m, j) => <MagPlate key={m.id} m={m} n={sg.first + j} />)}</div>);
      }
    }
  }
  return <div className="mag-body">{out}</div>;
}

/** Colophon after the sign-off: where the piece first ran, and a door to the photo archive. */
export function Colophon({ publication, issue, date }: { publication?: string; issue?: string; date?: string }) {
  const { locale } = useLocale();
  const where = [publication, issue].filter(Boolean).join(' - ');
  return (
    <>
    <aside className="mag-bio" aria-label="About the author">
      <div className="relative min-h-56 md:min-h-0"><Image src="/media/portrait/portrait-varsity.webp" alt="Nguyễn Nhật Minh (Brian)" fill sizes="(min-width: 768px) 22rem, 100vw" className="object-cover" /></div>
      <p>
        <strong>Nguyễn Nhật Minh (Brian)</strong>{' '}
        {pickLang({
          vi: 'là sinh viên năm nhất ngành Kinh tế quốc tế, Học viện Ngoại giao. Đam mê nhiếp ảnh và ưa xê dịch, Brian thích kể các câu chuyện văn hóa qua lăng kính nhiếp ảnh nghệ thuật. Bên cạnh kinh tế học, Minh đặc biệt quan tâm đến quan hệ kinh tế quốc tế, luôn tìm kiếm những "dòng chảy" kết nối thế giới rộng lớn.',
          en: 'is a first-year International Economics student at the Diplomatic Academy of Vietnam. A photographer who loves to wander, Brian tells cultural stories through an artistic lens. Beyond economics, he is drawn to international economic relations, always looking for the "currents" that connect a wider world.',
          ko: '외교아카데미 국제경제학과 1학년입니다. 사진과 여행을 사랑하며, 예술 사진의 시선으로 문화 이야기를 전합니다. 경제학과 함께 국제 경제 관계에 깊은 관심을 두고, 더 넓은 세계를 잇는 "흐름"을 늘 찾고 있습니다.',
        }, locale)}
      </p>
    </aside>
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
    </>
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
