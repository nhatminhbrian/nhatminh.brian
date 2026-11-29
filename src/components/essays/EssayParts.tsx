'use client';

import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion, useScroll } from 'framer-motion';
import { useState } from 'react';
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

/** 1px reading progress hairline under the header. */
export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const reduce = useReducedMotion();
  return <motion.div aria-hidden className="fixed inset-x-0 top-[calc(3.5rem+env(safe-area-inset-top))] z-40 h-px origin-left bg-ice-100/70" style={{ scaleX: reduce ? 1 : scrollYProgress }} />;
}
