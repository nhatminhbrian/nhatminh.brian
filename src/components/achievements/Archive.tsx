'use client';

import { ShareButton } from '@/components/ShareButton';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useId, useMemo, useState } from 'react';
import { useLocale, useT, useTerms, useTr } from '@/components/i18n/LanguageProvider';
import { Lightbox } from '@/components/gallery/Lightbox';
import type { AcademicYear, Achievement, AchievementCategory, ResolvedMedia, Semester } from '@/data/types';

type Item = Omit<Achievement, 'cover'> & { cover?: ResolvedMedia; photos?: ResolvedMedia[] };
type Props = {
  items: Item[];
  years: AcademicYear[];
  semesters: Semester[];
  categories: AchievementCategory[];
};

const ALL = 'Tất cả';
/** Fallback flagship set when no entry is marked "Cột mốc chính" in Studio. */
const AUTO_MILESTONES = ['sseayp-50', 'sv5t-2026', 'ielts', 'nhan-quan-the-ky', 'project-portfolio-uic'];
const TIER = {
  core: { vi: 'Cột mốc chính', en: 'Core milestones', ko: '핵심 이정표' },
  archive: { vi: 'Toàn bộ hồ sơ theo thời gian', en: 'Chronological archive', ko: '전체 연대기 아카이브' },
  open: { vi: 'Xem chi tiết', en: 'View details', ko: '자세히 보기' },
};
const CATEGORY_ORDER: AchievementCategory[] = ['Kinh tế', 'Lãnh đạo', 'Nhiếp ảnh', 'Truyền thông', 'Quốc tế', 'Học thuật', 'Cộng đồng', 'Chứng chỉ'];

function FilterGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  counts,
}: {
  label: string;
  options: T[];
  value: T | typeof ALL;
  onChange: (v: T | typeof ALL) => void;
  counts: Record<string, number>;
}) {
  const allLabel = useT()('common.all');
  const term = useTerms();
  return (
    <fieldset className="min-w-0">
      <legend className="eyebrow mb-3">{label}</legend>
      <div className="-mx-1 flex gap-1 overflow-x-auto pb-1 [scrollbar-width:none]">
        {([ALL, ...options] as (T | typeof ALL)[]).map((opt) => {
          const active = value === opt;
          const n = counts[opt] ?? 0;
          return (
            <button
              key={opt}
              type="button"
              aria-pressed={active}
              disabled={!active && n === 0}
              onClick={() => onChange(opt)}
              className="flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-hairline bg-ice-100/[0.03] px-4 text-sm text-ice-300 transition-colors hover:border-hairline-strong hover:text-ice-100 disabled:opacity-35 aria-pressed:border-ice-100 aria-pressed:bg-ice-100 aria-pressed:text-night-950"
            >
              {opt === ALL ? allLabel : term(opt)}
              <span className="ui-label text-[0.625rem] opacity-70">{n}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Archive({ items, years, semesters, categories }: Props) {
  const [year, setYear] = useState<AcademicYear | typeof ALL>(ALL);
  const [semester, setSemester] = useState<Semester | typeof ALL>(ALL);
  const [category, setCategory] = useState<AchievementCategory | typeof ALL>(ALL);
  const [calYear, setCalYear] = useState<string>(ALL);
  const [hlOnly, setHlOnly] = useState(false);
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const cats = useMemo(() => [...categories].sort((a, b) => (CATEGORY_ORDER.indexOf(a) + 99) % 99 - (CATEGORY_ORDER.indexOf(b) + 99) % 99), [categories]);
  const calYears = useMemo(() => [...new Set(items.map((a) => a.calYear).filter((y): y is string => !!y))].sort().reverse(), [items]);
  const hlCount = items.filter((a) => a.highlight).length;

  // featuredOrder 1, 2, 3... first; unnumbered milestones keep the archive order (order, then newest)
  const marked = items.filter((a) => a.featuredMilestone).toSorted((a, b) => (a.featuredOrder ?? 999) - (b.featuredOrder ?? 999));
  const milestones: Item[] = marked.length
    ? marked.slice(0, 5)
    : AUTO_MILESTONES.map((k) => items.find((a) => a.id === `cms-achievement-${k}`)).filter((a): a is Item => !!a);
  const openRow = (id: string) => {
    setOpen((prev) => new Set(prev).add(id));
    const url = new URL(window.location.href);
    url.searchParams.set('item', id);
    window.history.replaceState(window.history.state, '', url);
    requestAnimationFrame(() => document.getElementById(`row-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  };

  // deep link: ?item=<id> opens and scrolls to that entry
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('item');
    if (!q) return;
    const hit = items.find((a) => a.id === q || a.id === `cms-${q}`);
    if (!hit) return;
    const r = requestAnimationFrame(() => {
      setOpen(new Set([hit.id]));
      document.getElementById(`row-${hit.id}`)?.scrollIntoView({ block: 'center' });
    });
    return () => cancelAnimationFrame(r);
  }, [items]);
  const baseId = useId();
  const t = useT();
  const L = useTr();
  const term = useTerms();
  const { locale } = useLocale();
  const [viewer, setViewer] = useState<{ id: string; i: number } | null>(null);
  const photosOf = (a: Item): ResolvedMedia[] => {
    const list = a.photos?.length ? a.photos : a.cover ? [a.cover] : [];
    if (locale === 'vi') return list;
    return list.map((m) => ({ ...m, alt: m.loc?.[locale]?.alt || m.alt, caption: m.loc?.[locale]?.caption || m.caption }));
  };
  const viewing = viewer ? items.find((a) => a.id === viewer.id) : undefined;

  const match = (a: Item, y = year, s = semester, c = category, cy = calYear) =>
    (y === ALL || a.year === y) && (s === ALL || a.semester === s) && (c === ALL || a.category === c) &&
    (cy === ALL || a.calYear === cy) && (!hlOnly || !!a.highlight);

  const filtered = useMemo(() => items.filter((a) => match(a)), [items, year, semester, category, calYear, hlOnly]); // eslint-disable-line react-hooks/exhaustive-deps

  // facet counts reflect the other two active filters
  const counts = useMemo(() => {
    const y: Record<string, number> = { [ALL]: 0 };
    const s: Record<string, number> = { [ALL]: 0 };
    const c: Record<string, number> = { [ALL]: 0 };
    const cy: Record<string, number> = { [ALL]: 0 };
    for (const a of items) {
      if (match(a, year, semester, category, ALL)) { cy[ALL]++; if (a.calYear) cy[a.calYear] = (cy[a.calYear] ?? 0) + 1; }
      if (match(a, ALL, semester, category)) { y[ALL]++; y[a.year] = (y[a.year] ?? 0) + 1; }
      if (match(a, year, ALL, category)) { s[ALL]++; s[a.semester] = (s[a.semester] ?? 0) + 1; }
      if (match(a, year, semester, ALL)) { c[ALL]++; c[a.category] = (c[a.category] ?? 0) + 1; }
    }
    return { y, s, c, cy };
  }, [items, year, semester, category, calYear, hlOnly]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (id: string) => {
    const opening = !open.has(id);
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    const url = new URL(window.location.href);
    if (opening) url.searchParams.set('item', id);
    else if (url.searchParams.get('item') === id) url.searchParams.delete('item');
    window.history.replaceState(window.history.state, '', url);
  };

  const reset = () => { setYear(ALL); setSemester(ALL); setCategory(ALL); setCalYear(ALL); setHlOnly(false); };
  const filtering = year !== ALL || semester !== ALL || category !== ALL || calYear !== ALL || hlOnly;

  return (
    <div>
      {milestones.length > 0 && (
        <section aria-labelledby="tier-core" className="mb-20">
          <h2 id="tier-core" className="eyebrow mb-6">(I) - {TIER.core[locale]}</h2>
          <ol className="grid gap-px overflow-hidden rounded-[2px] border border-white/[0.06] bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-6">
            {milestones.map((a, i) => {
              const img = photosOf(a)[0];
              return (
                <li key={a.id} className={`bg-night-950 ${i < 2 ? 'lg:col-span-3' : 'lg:col-span-2'}`}>
                  <button type="button" onClick={() => openRow(a.id)} className="group grid h-full w-full content-start text-left">
                    {!img && (
                      <span aria-hidden className={`milestone-poster relative block overflow-hidden ${i < 2 ? 'aspect-[16/9]' : 'aspect-[4/3]'}`}>
                        <span className="absolute left-6 top-6 font-sans tabular-nums text-[11px] uppercase tracking-[0.06em] text-[#7dd3fc] md:left-8 md:top-8">{term(a.category)}</span>
                        <span className="absolute -bottom-[0.12em] right-4 font-display text-[clamp(5rem,12vw,11rem)] leading-none text-transparent [-webkit-text-stroke:1px_rgb(226_237_245/0.35)] transition-transform duration-700 group-hover:-translate-y-1">
                          {(String(L(a, 'period') ?? '').match(/\d{4}/g) ?? ['']).slice(-1)[0]}
                        </span>
                      </span>
                    )}
                    {img && (
                      <span className={`relative block overflow-hidden ${i < 2 ? 'aspect-[16/9]' : 'aspect-[4/3]'}`}>
                        <Image src={img.src} alt={img.alt} fill sizes={i < 2 ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 33vw, 100vw'} placeholder={img.blur ? 'blur' : 'empty'} blurDataURL={img.blur || undefined} className="object-cover transition-transform duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]" />
                      </span>
                    )}
                    <span className="grid gap-3 p-6 md:p-8">
                      <span className="flex items-center justify-between ui-label text-[0.625rem] text-steel-400">
                        <span>{String(i + 1).padStart(2, '0')} · {term(a.category)}</span>
                        <span>{L(a, 'period') as string}</span>
                      </span>
                      <span className={`display text-ice-100 ${i < 2 ? 'text-[clamp(1.75rem,3vw,2.6rem)]' : 'text-[clamp(1.4rem,2vw,1.85rem)]'}`}>{L(a, 'title') as string}</span>
                      <span className="text-sm text-ice-300">{L(a, 'organisation') as string}</span>
                      {(a.metric || a.ownership) && (
                        <span className="mt-2 grid gap-1 border-t border-white/[0.06] pt-4">
                          {a.metric && <span className="font-display text-xl text-ice-100">{L(a, 'metric') as string}</span>}
                          {a.ownership && <span className="text-sm leading-relaxed text-steel-300">{L(a, 'ownership') as string}</span>}
                        </span>
                      )}
                      <span className="mt-2 ui-label text-[0.625rem] text-steel-300 transition-colors group-hover:text-ice-100">{TIER.open[locale]} →</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <h2 className="eyebrow mb-4">(II) - {TIER.archive[locale]}</h2>
      <div className="z-30 -mx-[var(--gutter)] border-y border-hairline bg-night-950/30 px-[var(--gutter)] py-5 backdrop-blur-xl backdrop-saturate-150 lg:sticky lg:top-14">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto]">
          <FilterGroup label={t('ach.category')} options={cats} value={category} onChange={setCategory} counts={counts.c} />
          <div className="flex min-w-0 gap-6">
            {calYears.length > 0 && <FilterGroup label={t('ach.calYear')} options={calYears} value={calYear} onChange={setCalYear} counts={counts.cy} />}
            {hlCount > 0 && (
              <fieldset className="shrink-0">
                <legend className="eyebrow mb-3">{t('ach.highlights')}</legend>
                <button
                  type="button"
                  aria-pressed={hlOnly}
                  onClick={() => setHlOnly((v) => !v)}
                  className="flex min-h-11 items-center gap-2 rounded-full border border-hairline bg-ice-100/[0.03] px-4 text-sm text-ice-300 transition-colors hover:border-hairline-strong hover:text-ice-100 aria-pressed:border-ice-100 aria-pressed:bg-ice-100 aria-pressed:text-night-950"
                >
                  <span aria-hidden>★</span> {t('ach.highlights')}
                  <span className="ui-label text-[0.625rem] opacity-70">{hlCount}</span>
                </button>
              </fieldset>
            )}
          </div>
          <FilterGroup label={t('ach.year')} options={years} value={year} onChange={setYear} counts={counts.y} />
          <FilterGroup label={t('ach.semester')} options={semesters} value={semester} onChange={setSemester} counts={counts.s} />
        </div>
        <p className="mt-4 flex items-center gap-4 ui-label text-[0.6875rem] text-steel-300" aria-live="polite">
          <span>{filtered.length} / {items.length} {t('ach.entries')}</span>
          {filtering && (
            <button type="button" onClick={reset} className="min-h-11 border-b border-steel-400 text-ice-100 hover:border-ice-100">
              {t('ach.clear')}
            </button>
          )}
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="border-b border-hairline py-24 text-center">
          <p className="display text-4xl">{t('ach.none')}</p>
          <button type="button" onClick={reset} className="mt-6 min-h-11 border border-hairline-strong px-5 ui-label text-[0.6875rem] text-ice-100 hover:bg-ice-100 hover:text-night-950">
            {t('ach.showAll')}
          </button>
        </div>
      ) : (
        years.map((y) => {
          const group = filtered.filter((a) => a.year === y);
          if (group.length === 0) return null;
          return (
            <section key={y} aria-labelledby={`${baseId}-${y}`} className="mt-16">
              <h2 id={`${baseId}-${y}`} className="flex items-baseline justify-between border-b border-hairline-strong pb-4">
                <span className="display text-[clamp(3rem,8vw,6.5rem)]">{y}</span>
                <span className="ui-label text-[0.6875rem] text-steel-300">({String(group.length).padStart(2, '0')})</span>
              </h2>
              <ul>
                {group.map((a, i) => {
                  const isOpen = open.has(a.id);
                  const panelId = `${baseId}-${a.id}`;
                  return (
                    <li key={a.id} id={`row-${a.id}`} className="scroll-mt-40 border-b border-hairline">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggle(a.id)}
                        className="group grid w-full grid-cols-[2.5rem_1fr_2.75rem] items-start gap-3 py-6 text-left md:grid-cols-12 md:gap-6"
                      >
                        <span className="pt-1 ui-label text-[0.6875rem] text-steel-400 md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
                        <span className="md:col-span-6">
                          <span className="block font-display font-medium text-2xl leading-tight text-ice-100 transition-colors group-hover:text-steel-300 md:text-3xl">
                            {a.highlight && <span aria-label={t('ach.highlights')} className="mr-2 align-[0.2em] text-[0.55em] text-sky-300">★</span>}
                            {L(a, 'title') as string}
                          </span>
                          <span className="mt-1 block text-sm text-ice-300">{L(a, 'organisation') as string}</span>
                          <span className="mt-3 flex flex-wrap gap-2 md:hidden">
                            <Tag>{term(a.semester)}</Tag><Tag>{term(a.category)}</Tag>
                          </span>
                        </span>
                        <span className="hidden gap-2 md:col-span-4 md:flex md:flex-wrap md:pt-2">
                          <Tag>{term(a.semester)}</Tag><Tag>{term(a.category)}</Tag><Tag muted>{L(a, 'period') as string}</Tag>
                        </span>
                        <span aria-hidden className="flex h-11 w-11 items-center justify-center border border-hairline text-xl text-ice-100 transition-transform duration-300 group-hover:border-hairline-strong md:col-span-1 md:justify-self-end">
                          <span className={`transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`}>+</span>
                        </span>
                        <span className="sr-only">{isOpen ? 'Collapse details' : 'Expand details'}</span>
                      </button>

                      <div
                        id={panelId}
                        role="region"
                        aria-label={L(a, 'title') as string}
                        className={`grid transition-[grid-template-rows] duration-500 ease-[var(--ease-editorial)] ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                        inert={!isOpen}
                      >
                        <div className="overflow-hidden">
                          <div className="grid gap-6 pb-10 md:grid-cols-12 md:gap-6">
                            <div className="md:col-span-6 md:col-start-2">
                              {a.subtitle && <p className="font-display font-medium text-xl text-steel-300">{L(a, 'subtitle') as string}</p>}
                              {a.role && <p className="eyebrow mt-3">{L(a, 'role') as string} · {L(a, 'period') as string}</p>}
                              <p className="prose-ice mt-4">{L(a, 'summary') as string}</p>
                              <ul className="mt-5 space-y-2">
                                {(L(a, 'details') as string[]).map((d) => (
                                  <li key={d} className="grid grid-cols-[1rem_1fr] text-sm leading-relaxed text-ice-300">
                                    <span aria-hidden className="text-steel-400">-</span>{d}
                                  </li>
                                ))}
                              </ul>
                              {(a.ownership || a.metric || a.link || photosOf(a).length > 0) && (
                                <dl className="mt-8 grid gap-5 border-t border-white/[0.06] pt-6 sm:grid-cols-3">
                                  {a.ownership && (
                                    <div><dt className="ui-label text-[0.625rem] text-steel-400">{t('ach.ownership')}</dt><dd className="mt-2 text-sm leading-relaxed text-ice-100">{L(a, 'ownership') as string}</dd></div>
                                  )}
                                  {a.metric && (
                                    <div><dt className="ui-label text-[0.625rem] text-steel-400">{t('ach.metric')}</dt><dd className="mt-2 font-display text-xl text-ice-100">{L(a, 'metric') as string}</dd></div>
                                  )}
                                  {(a.link || photosOf(a).length > 0) && (
                                    <div>
                                      <dt className="ui-label text-[0.625rem] text-steel-400">{t('ach.proof')}</dt>
                                      <dd className="mt-2 text-sm text-ice-100">
                                        {a.link ? <a href={a.link.href} target="_blank" rel="noopener noreferrer" className="border-b border-ice-300 hover:border-ice-100">{a.link.label} ↗</a>
                                          : <button type="button" onClick={() => setViewer({ id: a.id, i: 0 })} className="border-b border-ice-300 hover:border-ice-100">{photosOf(a).length} ↗</button>}
                                      </dd>
                                    </div>
                                  )}
                                </dl>
                              )}
                              {a.link && (
                                <Link href={a.link.href} className="mt-6 inline-flex min-h-11 items-center gap-2 border-b border-ice-300 ui-label text-[0.6875rem] text-ice-100 hover:border-ice-100">
                                  {a.link.label} →
                                </Link>
                              )}
                              {/* đường dẫn ?item= đã mở sẵn mục này: chia sẻ là người nhận thấy ngay thành tích đó */}
                              <ShareButton
                                title={L(a, 'title') as string}
                                className="mt-6 flex min-h-11 items-center gap-2 ui-label text-[0.6875rem] text-steel-300 transition-colors hover:text-ice-100"
                                label={t('ach.share', 'Share')}
                                copiedLabel={t('ach.copied', 'Link copied')}
                              />
                            </div>
                            {photosOf(a).length > 0 && (
                              <div className={`grid grid-cols-2 gap-3 md:col-span-4 md:col-start-9 ${photosOf(a).length > 2 ? 'md:grid-cols-3' : ''} ${photosOf(a).length === 1 ? '!grid-cols-1' : ''}`}>
                                {photosOf(a).map((m, i) => (
                                  <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => setViewer({ id: a.id, i })}
                                    aria-label={`${m.alt} - ${i + 1}/${photosOf(a).length}`}
                                    className={`group relative overflow-hidden rounded-[2px] bg-night-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ice-100 ${photosOf(a).length === 1 ? 'aspect-[4/3]' : 'aspect-square'}`}
                                  >
                                    <Image
                                      src={m.src}
                                      alt={m.alt}
                                      fill
                                      sizes={photosOf(a).length === 1 ? '(min-width: 768px) 30vw, 100vw' : '(min-width: 768px) 12vw, 50vw'}
                                      placeholder={m.blur ? 'blur' : 'empty'}
                                      blurDataURL={m.blur || undefined}
                                      className="object-cover transition-transform duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                                    />
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })
      )}
      {viewing && (
        <Lightbox
          photos={photosOf(viewing)}
          index={viewer!.i}
          onClose={() => setViewer(null)}
          onIndex={(i) => setViewer((v) => (v ? { ...v, i } : v))}
          label={L(viewing, 'title') as string}
          gear={L(viewing, 'organisation') as string}
        />
      )}
    </div>
  );
}

function Tag({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  return (
    <span className={`border border-hairline px-2 py-1 ui-label text-[0.625rem] ${muted ? 'text-steel-400' : 'text-steel-300'}`}>
      {children}
    </span>
  );
}
