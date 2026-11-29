'use client';

import { motion, useReducedMotion, useScroll } from 'framer-motion';
import { useLocale } from '@/components/i18n/LanguageProvider';
import { pickLang, type Localized } from '@/i18n/pick';

/** Localized text with VI fallback. */
export function Lx({ v }: { v: Localized }) {
  const { locale } = useLocale();
  return <>{pickLang(v, locale)}</>;
}

/** Longform body: paragraphs split on blank lines, Newsreader at reading size. */
export function EssayBody({ body, fallback }: { body: Localized; fallback: Localized }) {
  const { locale } = useLocale();
  const text = pickLang(body, locale);
  if (!text) return <p className="font-display text-xl leading-relaxed text-steel-300">{pickLang(fallback, locale)}</p>;
  return (
    <div className="essay-body">
      {text.split(/\n\s*\n/).map((p, i) => (
        <p key={i}>{p.trim()}</p>
      ))}
    </div>
  );
}

/** 1px reading progress hairline under the header. */
export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const reduce = useReducedMotion();
  return <motion.div aria-hidden className="fixed inset-x-0 top-[calc(3.5rem+env(safe-area-inset-top))] z-40 h-px origin-left bg-ice-100/70" style={{ scaleX: reduce ? 1 : scrollYProgress }} />;
}
