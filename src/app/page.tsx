import Link from 'next/link';
import { Photo } from '@/components/Photo';
import { Marker } from '@/components/Marker';
import { Reveal } from '@/components/Reveal';
import { HeroParallax } from '@/components/home/HeroParallax';
import { L, T } from '@/components/i18n/LanguageProvider';
import { credentialLabels } from '@/data/home.i18n';
import { Suspense } from 'react';
import { getCmsAchievements, getHome, getPresets } from '@/sanity/fetch';
import { HeroPitch, HeroPitchStatic, PitchAchievements, PitchShowcase, type PitchAchievement } from '@/components/home/Pitch';
import { IndexNav, type IndexItem } from '@/components/home/IndexNav';
import { ShowcaseStack } from '@/components/showcase/ShowcaseStack';
import { getFeaturedWorks, resolve } from '@/lib/content';
import { credentials, profile } from '@/data/profile';
import { InterestReel } from '@/components/home/InterestReel';

export default async function HomePage() {
  const [featured, home, presets, cmsAch] = await Promise.all([getFeaturedWorks(), getHome(), getPresets(), getCmsAchievements()]);
  const { positioningI18n, statusI18n, aboutI18n, interestsI18n, city, lensesI18n, milestonesI18n, philosophyI18n, visionI18n } = home;
  const wanted = new Set(presets.flatMap((p) => p.achievements));
  const pitchAch: PitchAchievement[] = cmsAch.filter((a) => wanted.has(a.id)).map((a) => ({
    id: a.id,
    title: { vi: a.title, en: a.i18n?.en?.title as string | undefined, ko: a.i18n?.ko?.title as string | undefined },
    organisation: { vi: a.organisation, en: a.i18n?.en?.organisation as string | undefined, ko: a.i18n?.ko?.organisation as string | undefined },
    period: a.period,
  }));
  const hero = resolve(profile.heroPortrait);
  const about = resolve(profile.aboutPortrait);
  const podium = resolve(profile.diplomacyPortrait);

  const index: IndexItem[] = [
    { index: '01', label: 'Gallery', labelKey: 'nav.gallery', subKey: 'index.gallery', labelVi: 'Thư viện ảnh', href: '/gallery', preview: resolve({ id: 'sseayp-004-008', alt: '' }),
      meta: { vi: 'Thư mục sự kiện theo năm và nhóm đối tác - SSEAYP, Đoàn Thanh niên HVNG, Đường phố & Du hành.', en: 'Event folders indexed by year and partner group - SSEAYP, HVNG Youth Union, Street & Travel.', ko: '연도와 파트너 그룹별 행사 폴더 - SSEAYP, 외교아카데미 청년회, 거리 & 여행.' } },
    { index: '02', label: 'Portfolios', labelKey: 'nav.portfolios', subKey: 'index.portfolios', labelVi: 'Ba ấn bản tương tác', href: '/portfolios', preview: resolve({ id: 'nqtk-005-009', alt: '' }),
      meta: { vi: 'Project Portfolio, SSEAYP 49 và Nhãn Quan Thế Kỷ - dựng lại cho web, kèm bản PDF gốc.', en: 'Project Portfolio, SSEAYP 49th and Nhãn Quan Thế Kỷ - re-engineered for the web, with original PDFs.', ko: '프로젝트 포트폴리오, SSEAYP 49, 냔 꾸안 테 끼 - 웹용으로 재구성, 원본 PDF 포함.' } },
    { index: '03', label: 'Achievements', labelKey: 'nav.achievements', subKey: 'index.achievements', labelVi: 'Thành tích theo năm học', href: '/achievements', preview: resolve({ id: 'portrait-podium', alt: '' }),
      meta: { vi: 'Lưu trữ lọc theo năm học, học kỳ và lĩnh vực, 2022 - 2027.', en: 'Filterable archive by academic year, semester and category, 2022 - 2027.', ko: '학년도, 학기, 분야별로 필터링되는 아카이브, 2022 - 2027.' } },
    { index: '04', label: 'Collaborate', labelKey: 'nav.collaborate', subKey: 'index.collaborate', labelVi: 'Hợp tác', href: '/collaborate', preview: resolve({ id: 'portrait-camera-2', alt: '' }),
      meta: { vi: 'Ba bước: email, Facebook, chủ đề. Nhận thư xác nhận ngay.', en: 'Three steps: email, Facebook, scope. Instant confirmation email.', ko: '이메일, 페이스북, 주제 3단계. 즉시 확인 메일 발송.' } },
    { index: '05', label: 'Publications', labelKey: 'nav.essays', subKey: 'index.essays', labelVi: 'Ấn phẩm & Nghiên cứu', href: '/essays', preview: resolve({ id: 'nqtk-007-015', alt: '' }),
      meta: { vi: 'Bài viết tạp chí nhiếp ảnh, tản văn văn hóa và nghiên cứu kinh tế.', en: 'Photography magazine features, cultural essays and economics research.', ko: '사진 매거진 기고문, 문화 에세이, 경제학 연구.' } },
  ];

  return (
    <>
      {/* ─── Hero ─────────────────────────────────────────── */}
      <section className="hairline-grid relative overflow-hidden" aria-labelledby="hero-title">
        <div className="frame grid grid-cols-12 gap-x-4 pb-16 pt-10 md:pb-24 md:pt-14">
          <div className="col-span-12 flex items-center justify-between ui-label text-[0.6875rem] text-steel-300 md:col-span-12">
            <span><T k="home.portfolioYear" /></span>
            <span className="hidden sm:inline"><L t={city} /></span>
            <span>{profile.handle}</span>
          </div>

          <div className="relative col-span-12 mt-8 md:col-span-6 md:col-start-7 md:row-span-2 md:row-start-2 md:mt-10">
            <HeroParallax className="print relative aspect-[4/5] md:aspect-[2/3]">
              <Photo media={hero} fill priority sizes="(min-width: 768px) 50vw, 100vw" />
              <div className="absolute inset-0 bg-gradient-to-t from-night-950/70 via-transparent to-transparent" />
              <span className="telemetry absolute left-4 top-4 flex items-center gap-2 text-ice-100/85"><span className="h-1.5 w-1.5 rounded-full bg-[var(--apple-green)] motion-safe:animate-pulse" />REC</span>
              <span className="telemetry absolute right-4 top-4 text-ice-100/70">SYS // ARCHIVE-26</span>
              <span className="telemetry absolute bottom-4 left-4 hidden text-ice-100/70 md:inline">CANON EOS 6D</span>
            </HeroParallax>
            <span className="vf-ticks hidden md:block" aria-hidden />
            <p className="mt-3 hidden justify-between ui-label text-[0.625rem] text-steel-400 md:flex">
              <span>Fig. 01 - Self, under open sky</span>
              <span>{profile.gear}</span>
            </p>
          </div>

          <h1
            id="hero-title"
            className="display relative z-10 col-span-12 -mt-24 min-w-0 md:col-span-6 md:col-start-1 md:row-start-2 md:mt-0 md:self-end md:pb-10 md:pr-6"
          >
            <span className="brand-mark rise-mask whitespace-nowrap pt-[0.08em] text-[clamp(3.25rem,16vw,5.5rem)] leading-[0.95] md:text-[clamp(3.25rem,8.2vw,8rem)]"><span className="rise">Brian<span className="text-steel-300">.</span></span></span>
            <span className="rise-mask mt-3 pl-[1.5vw] text-[clamp(2rem,5.2vw,4.75rem)] font-[family-name:var(--font-serif-italic)] font-normal italic leading-[1.08] tracking-[-0.01em] text-steel-300 md:pl-[2vw]">
              <span className="rise" style={{ animationDelay: '180ms' }}>Nguyễn Nhật Minh</span>
            </span>
          </h1>

          <div className="col-span-12 mt-8 grid content-start gap-6 md:col-span-5 md:row-start-3 md:mt-6">
            <Suspense fallback={<HeroPitchStatic positioning={positioningI18n} status={statusI18n} />}>
              <HeroPitch presets={presets} positioning={positioningI18n} status={statusI18n} />
            </Suspense>
            <p className="font-display font-medium text-2xl leading-snug text-ice-100 md:text-3xl">
              “<T k="home.tagline" />”
            </p>
            <p className="eyebrow">
              {profile.handle} · <T k="home.role" />
            </p>
          </div>
        </div>
      </section>

      {/* ─── Index 01–04 ──────────────────────────────────── */}
      <section className="frame mt-8" aria-labelledby="index-title">
        <div className="mb-6 flex items-end justify-between">
          <h2 id="index-title" className="eyebrow"><T k="home.index" /></h2>
          <p className="hidden ui-label text-[0.625rem] text-steel-400 md:block"><T k="home.hover" /></p>
        </div>
        <IndexNav items={index} />
      </section>

      {/* ─── Featured Works - cinema-archival stack ───────── */}
      <section className="mt-32" aria-labelledby="featured-title">
        <div className="frame">
          <Marker index="(★)" label={<T k="home.featured" />} />
          <h2 id="featured-title" className="display mt-8 text-[clamp(2.75rem,7vw,6.5rem)]">
            <em className="font-[family-name:var(--font-serif-italic)] font-normal tracking-[-0.005em] text-steel-300"><T k="home.nowScreening" /></em>
          </h2>
          <p className="mt-3 ui-label text-[0.6875rem] text-steel-400"><T k="home.reelHint" /></p>
        </div>
        <Suspense fallback={<ShowcaseStack items={featured} label="Featured" />}>
          <PitchShowcase items={featured} presets={presets} label="Featured" />
        </Suspense>
      </section>

      <Suspense fallback={null}>
        <PitchAchievements presets={presets} achievements={pitchAch} />
      </Suspense>

      {/* ─── Dual-lens bio: editorial split-lens bento ─────── */}
      <section className="frame mt-16" aria-labelledby="lens-title">
        <Marker index="(A/B)" label={<T k="home.dualLens" />} />
        <Reveal className="mt-10 grid items-stretch gap-4 md:grid-cols-12 md:gap-6">
          <h2 id="lens-title" className="display self-end text-[clamp(2.75rem,6vw,5.5rem)] md:col-span-5">
            <T k="home.dualTitle" />
          </h2>
          <figure className="lg overflow-hidden rounded-[28px] p-2 md:col-span-7">
            <div className="print relative aspect-[16/9] overflow-hidden rounded-[22px]">
              <Photo media={podium} fill sizes="(min-width: 768px) 58vw, 100vw" />
            </div>
            <figcaption className="px-3 pb-1 pt-3 ui-label text-[0.6875rem] text-steel-400">Fig. 02 - Diplomatic Academy of Viet Nam</figcaption>
          </figure>
        </Reveal>

        <div className="relative mt-4 grid gap-4 md:mt-6 md:grid-cols-2 md:gap-6">
          {lensesI18n.map((lens, i) => (
            <Reveal key={lens.index} delay={i * 0.1} className="lg rounded-[28px] p-6 md:p-9">
              <p className="flex items-baseline justify-between gap-4">
                <span className="shrink-0 whitespace-nowrap ui-label text-[0.6875rem] text-steel-300">{lens.index} <L t={lens.label} /></span>
                <span className="text-right ui-label text-[0.625rem] text-steel-400">{lens.meta}</span>
              </p>
              <h3 className="mt-6 font-display font-medium text-4xl text-ice-100 md:text-5xl"><L t={lens.title} /></h3>
              <p className="mt-1 font-display font-medium text-xl text-steel-300"><L t={lens.sub} /></p>
              <div className="mt-6 space-y-4">
                {lens.body.map((p) => (
                  <p key={p.en} className="prose-ice"><L t={p} /></p>
                ))}
              </div>
            </Reveal>
          ))}
          {/* optical crosshair joining the two lenses */}
          <span aria-hidden className="lens-cross pointer-events-none absolute left-1/2 top-0 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border border-white/15 bg-night-950/80 px-4 py-2 ui-label text-[0.625rem] text-ice-100 backdrop-blur-xl md:inline-flex">
            <span className="text-[#38BDF8]">[ + ]</span> A × B // One perspective
          </span>
        </div>
      </section>

      {/* ─── About: right-anchored magazine spread ────────── */}
      <section className="frame mt-32" aria-labelledby="about-title">
        <Marker index="(05)" label={<T k="home.about" />} />
        <h2 id="about-title" className="display mt-10 max-w-[18ch] text-[clamp(2.5rem,6vw,5.5rem)] [text-wrap:balance]">
          <T k="home.aboutTitle" />
        </h2>
        <div className="mt-12 grid gap-12 md:grid-cols-[1.35fr_0.85fr] md:gap-16">
          <div className="space-y-6 self-start">
            {aboutI18n.map((p) => (
              <p key={p.en} className="prose-ice text-[1.0625rem] leading-relaxed"><L t={p} /></p>
            ))}
          </div>
          <div className="relative">
            <div className="print relative aspect-[3/4] overflow-hidden rounded-[22px]">
              <Photo media={about} fill sizes="(min-width: 768px) 32vw, 100vw" />
            </div>
            <aside className="relative -mt-5 ml-4 mr-0 rounded-[22px] border border-white/15 bg-[#070D14]/90 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.75)] backdrop-blur-2xl md:-ml-12 md:p-6">
              <p className="font-display text-[1.15rem] leading-snug text-[#F4F7FA]"><L t={visionI18n} /></p>
              <p className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <span className="ui-label text-[0.625rem] text-[#F4F7FA]/80">CANON EOS 6D · EF 24-105MM F/4 · HANOI</span>
                <span className="signature -rotate-3 text-3xl text-[#F4F7FA]/90">@_wandergraph_</span>
              </p>
            </aside>
          </div>
        </div>

        <div className="mt-28 grid gap-10 md:mt-36 md:grid-cols-12">
          <h3 className="display text-[clamp(2.25rem,4vw,3.75rem)] md:col-span-4">
            <T k="home.philosophy" />
          </h3>
          <ol className="md:col-span-8">
            {philosophyI18n.map((p, i) => (
              <li key={p.en} className="grid grid-cols-[3rem_1fr] items-baseline gap-4 border-t border-hairline py-5 last:border-b">
                <span className="ui-label text-[0.6875rem] text-steel-300">({String(i + 1).padStart(2, '0')})</span>
                <span className="text-lg text-ice-100 md:text-xl"><L t={p} /></span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ─── Milestones & credentials ─────────────────────── */}
      <section className="frame mt-32" aria-labelledby="milestones-title">
        <Marker index="(06)" label={<T k="home.milestones" />} />
        <h2 id="milestones-title" className="sr-only">Milestones</h2>
        <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {milestonesI18n.map((m) => (
            <li key={m.year} className="border-t border-white/[0.06] pt-6">
              <p className="display text-5xl">{m.year}</p>
              <p className="mt-4 text-sm leading-relaxed text-ice-300"><L t={m.text} /></p>
            </li>
          ))}
        </ol>
        <dl className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
          {credentials.map((c) => (
            <div key={c.label} className="border-t border-hairline pt-4">
              <dt className="eyebrow">{credentialLabels[c.label] ? <L t={credentialLabels[c.label]} /> : c.label}</dt>
              <dd className="mt-2 font-display font-medium text-4xl text-ice-100">{c.value}</dd>
              <dd className="ui-label text-[0.625rem] text-steel-400">{c.year}</dd>
            </div>
          ))}
        </dl>
        <InterestReel items={interestsI18n} />
        <Link href="/achievements" className="mt-10 inline-flex min-h-11 items-center gap-3 border-b border-ice-300 ui-label text-[0.6875rem] text-ice-100 hover:border-ice-100">
          <T k="home.fullArchive" />
        </Link>
      </section>
    </>
  );
}
