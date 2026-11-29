'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useScroll, motion, useReducedMotion } from 'framer-motion';
import { useLocale } from '@/components/i18n/LanguageProvider';
import { pickLang } from '@/i18n/pick';
import type { CaseBlock, CaseStudy } from '@/sanity/fetch';
import type { ResolvedMedia } from '@/data/types';

const BACK = { vi: 'Tất cả portfolio', en: 'All portfolios', ko: '모든 포트폴리오' } as const;

function Frame({ m, sizes, className = '' }: { m: ResolvedMedia; sizes: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-[2px] bg-night-900 ${className}`} style={{ aspectRatio: `${m.width} / ${m.height}` }}>
      <Image src={m.src} alt={m.alt} fill sizes={sizes} placeholder={m.blur ? 'blur' : 'empty'} blurDataURL={m.blur || undefined} className="object-cover" />
    </div>
  );
}

/**
 * Scrollytelling layout: narrative scrolls on the left, a sticky visual stage on the
 * right swaps to the image of whichever block is centred. 1px reading progress on top.
 */
export function CaseStudyView({ study }: { study: CaseStudy }) {
  const { locale } = useLocale();
  const p = (v: Parameters<typeof pickLang>[0]) => pickLang(v, locale);
  const { scrollYProgress } = useScroll();
  const reduce = useReducedMotion();
  const [stage, setStage] = useState<ResolvedMedia | undefined>(study.cover);
  const refs = useRef<(HTMLElement | null)[]>([]);

  const stageOf = (b: CaseBlock): ResolvedMedia | undefined =>
    b._type === 'narrativeText' || b._type === 'artifactHotspot' ? b.image : b._type === 'splitImage' ? b.left : undefined;

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = Number((e.target as HTMLElement).dataset.i);
          const m = stageOf(study.blocks[i]);
          if (m) setStage(m);
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    refs.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, [study.blocks]);

  return (
    <article className="pb-32">
      <motion.div aria-hidden className="fixed inset-x-0 top-[calc(3.5rem+env(safe-area-inset-top))] z-40 h-px origin-left bg-ice-100/70" style={{ scaleX: reduce ? 1 : scrollYProgress }} />

      <header className="frame grid gap-6 pb-12 pt-10 md:grid-cols-12 md:pt-16">
        <nav className="eyebrow md:col-span-12"><Link href="/portfolios" className="hover:text-ice-100">(02) {BACK[locale]}</Link></nav>
        <div className="md:col-span-8">
          {study.kicker && <p className="ui-label text-[0.6875rem] text-steel-300">{p(study.kicker)}</p>}
          <h1 className="display mt-4 text-[clamp(2.75rem,7vw,6.5rem)]">{p(study.title)}</h1>
          {study.summary && <p className="prose-ice mt-6 max-w-[56ch] text-lg">{p(study.summary)}</p>}
        </div>
        {study.meta.length > 0 && (
          <dl className="grid content-end gap-4 border-t border-white/[0.06] pt-5 md:col-span-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
            {study.meta.map((m, i) => (
              <div key={i}><dt className="ui-label text-[0.625rem] text-steel-400">{p(m.label)}</dt><dd className="mt-1 text-sm text-ice-100">{p(m.value)}</dd></div>
            ))}
          </dl>
        )}
      </header>

      <div className="frame grid gap-10 md:grid-cols-12">
        <div className="md:col-span-6">
          {study.blocks.map((b, i) => (
            <section key={b._key} ref={(el) => { refs.current[i] = el; }} data-i={i} className="border-t border-white/[0.06] py-14 md:min-h-[70vh] md:py-24">
              <Block b={b} p={p} />
              {/* mobile: the stage image sits inline */}
              {stageOf(b) && b._type !== 'splitImage' && b._type !== 'artifactHotspot' && <Frame m={stageOf(b)!} sizes="100vw" className="mt-8 md:hidden" />}
            </section>
          ))}
        </div>
        <div className="hidden md:col-span-6 md:block">
          <div className="sticky top-[calc(3.5rem+4rem)]">
            {stage && (
              <motion.div key={stage.id} initial={reduce ? false : { opacity: 0, scale: 0.985 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
                <Frame m={stage} sizes="50vw" className="max-h-[calc(100dvh-10rem)]" />
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

function Block({ b, p }: { b: CaseBlock; p: (v: Parameters<typeof pickLang>[0]) => string }) {
  switch (b._type) {
    case 'narrativeText':
      return (
        <>
          {b.heading && <h2 className="display text-[clamp(1.75rem,3vw,2.5rem)]">{p(b.heading)}</h2>}
          {b.body && p(b.body).split(/\n\s*\n/).map((t, i) => <p key={i} className="prose-ice mt-5">{t}</p>)}
        </>
      );
    case 'splitImage':
      return (
        <figure>
          <div className="grid grid-cols-2 gap-3">
            {b.left && <Frame m={b.left} sizes="(min-width: 768px) 25vw, 50vw" />}
            {b.right && <Frame m={b.right} sizes="(min-width: 768px) 25vw, 50vw" />}
          </div>
          {b.caption && <figcaption className="mt-3 ui-label text-[0.625rem] text-steel-400">{p(b.caption)}</figcaption>}
        </figure>
      );
    case 'artifactHotspot':
      return (
        <figure>
          {b.image && (
            <div className="relative">
              <Frame m={b.image} sizes="(min-width: 768px) 50vw, 100vw" />
              {b.spots.map((s, i) => (
                <span key={i} className="group absolute" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
                  <span tabIndex={0} className="grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/70 bg-night-950/70 text-[0.625rem] text-ice-100 outline-none focus-visible:ring-1 focus-visible:ring-ice-100">{i + 1}</span>
                  <span className="pointer-events-none absolute left-4 top-0 w-52 -translate-y-1/2 rounded-[2px] bg-night-950/90 p-3 text-xs leading-snug text-ice-100 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">{p(s.label)}</span>
                </span>
              ))}
            </div>
          )}
          {b.caption && <figcaption className="mt-3 ui-label text-[0.625rem] text-steel-400">{p(b.caption)}</figcaption>}
        </figure>
      );
    case 'metricStrip':
      return (
        <dl className="grid grid-cols-2 gap-6 sm:grid-cols-3">
          {b.items.map((m, i) => (
            <div key={i} className="border-t border-white/[0.06] pt-4"><dd className="display text-4xl text-ice-100">{m.value}</dd><dt className="mt-2 ui-label text-[0.625rem] text-steel-400">{p(m.label)}</dt></div>
          ))}
        </dl>
      );
    case 'pullQuote':
      return (
        <blockquote className="border-l border-ice-100/40 pl-6">
          <p className="display text-[clamp(1.6rem,2.8vw,2.4rem)] leading-tight text-ice-100">“{p(b.quote)}”</p>
          {b.cite && <cite className="mt-4 block not-italic ui-label text-[0.625rem] text-steel-400">{p(b.cite)}</cite>}
        </blockquote>
      );
  }
}
