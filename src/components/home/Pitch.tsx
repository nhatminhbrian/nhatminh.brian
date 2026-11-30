'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMemo } from 'react';
import { useLocale } from '@/components/i18n/LanguageProvider';
import { ShowcaseStack } from '@/components/showcase/ShowcaseStack';
import { pickLang, type Localized } from '@/i18n/pick';
import type { ShowcaseItem } from '@/data/types';
import type { PitchPreset } from '@/sanity/fetch';

export type PitchAchievement = { id: string; title: Localized; organisation: Localized; period: string };

function usePreset(presets: PitchPreset[]) {
  const key = useSearchParams().get('for');
  return key ? presets.find((p) => p.slug === key) ?? null : null;
}

const FOR = { vi: 'Dành cho', en: 'Prepared for', ko: '받는 곳' } as const;

/** Positioning tagline + live status pill. /?for=<slug> swaps in the preset's headline. */
export function HeroPitch({ presets, positioning, status }: { presets: PitchPreset[]; positioning: Localized; status: Localized }) {
  const { locale } = useLocale();
  const preset = usePreset(presets);
  return <HeroPitchView locale={locale} preset={preset} positioning={positioning} status={status} />;
}

export function HeroPitchStatic({ positioning, status }: { positioning: Localized; status: Localized }) {
  const { locale } = useLocale();
  return <HeroPitchView locale={locale} preset={null} positioning={positioning} status={status} />;
}

function HeroPitchView({ locale, preset, positioning, status }: { locale: 'vi' | 'en' | 'ko'; preset: PitchPreset | null; positioning: Localized; status: Localized }) {
  const headline = (preset?.headline && pickLang(preset.headline, locale)) || pickLang(positioning, locale);
  return (
    <div className="grid gap-4">
      <Link
        href="/collaborate"
        className="group inline-flex min-h-11 w-fit max-w-full items-center gap-2.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-1.5 ui-label text-[0.625rem] leading-snug text-steel-300 transition-[transform,border-color,background-color,color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-sky-400/40 hover:bg-white/[0.06] hover:text-ice-100 hover:shadow-[0_10px_30px_-12px_rgb(56_189_248/0.45)] md:min-h-0 md:backdrop-blur-xl"
      >
        <span aria-hidden className="relative flex h-1.5 w-1.5 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400/60 motion-reduce:animate-none" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-sky-400" />
        </span>
        <span className="min-w-0">{pickLang(status, locale)}</span>
        <span aria-hidden className="shrink-0 text-sky-300 transition-transform duration-300 group-hover:translate-x-0.5">→</span>
      </Link>
      {preset && (
        <p className="ui-label text-[0.625rem] text-sky-300">{FOR[locale]} - {preset.recipientLabel}</p>
      )}
      <p className="display text-[clamp(1.35rem,2.4vw,1.9rem)] text-ice-100">{headline}</p>
      {preset?.positioning && <p className="max-w-[48ch] text-[0.95rem] leading-relaxed text-steel-300">{pickLang(preset.positioning, locale)}</p>}
    </div>
  );
}

/** Featured reel, reordered by the preset's featuredWorks when /?for= is present. */
export function PitchShowcase({ items, presets, label }: { items: ShowcaseItem[]; presets: PitchPreset[]; label: string }) {
  const preset = usePreset(presets);
  const ordered = useMemo(() => {
    if (!preset?.featuredWorks.length) return items;
    const rank = (it: ShowcaseItem) => {
      const i = preset.featuredWorks.findIndex((k) => it.id === k || it.id.endsWith(`-${k}`) || it.href.endsWith(`/${k}`));
      return i === -1 ? 999 : i;
    };
    return [...items].sort((a, b) => rank(a) - rank(b));
  }, [items, preset]);
  return <ShowcaseStack items={ordered} label={label} ticket={false} />;
}

const SELECTED = { vi: 'Thành tích chọn lọc', en: 'Selected achievements', ko: '주요 성과' } as const;

/** Extra strip shown only for a preset with highlighted achievements. */
export function PitchAchievements({ presets, achievements }: { presets: PitchPreset[]; achievements: PitchAchievement[] }) {
  const { locale } = useLocale();
  const preset = usePreset(presets);
  if (!preset?.achievements.length) return null;
  const list = preset.achievements.map((id) => achievements.find((a) => a.id === id)).filter((a): a is PitchAchievement => !!a);
  if (!list.length) return null;
  return (
    <section className="frame mt-16" aria-label={SELECTED[locale]}>
      <p className="eyebrow">{SELECTED[locale]} - {preset.recipientLabel}</p>
      <ol className="mt-6 border-t border-white/[0.06]">
        {list.map((a, i) => (
          <li key={a.id} className="border-b border-white/[0.06]">
            <Link href={`/achievements?item=${encodeURIComponent(a.id)}`} className="group grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-baseline gap-4 py-4">
              <span className="ui-label text-[0.625rem] tabular-nums text-steel-400">{String(i + 1).padStart(2, '0')}</span>
              <span className="min-w-0">
                <span className="display block text-xl text-ice-100 transition-transform duration-500 group-hover:translate-x-1">{pickLang(a.title, locale)}</span>
                <span className="mt-1 block text-sm text-steel-400">{pickLang(a.organisation, locale)}</span>
              </span>
              <span className="ui-label text-[0.625rem] text-steel-400">{a.period}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
