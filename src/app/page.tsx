import Link from 'next/link';
import { Photo } from '@/components/Photo';
import { Marker } from '@/components/Marker';
import { HeroParallax } from '@/components/home/HeroParallax';
import { L, T } from '@/components/i18n/LanguageProvider';
import { credentialLabels, credentialValues } from '@/data/home.i18n';
import { Suspense } from 'react';
import { getCmsAchievements, getHome, getPresets } from '@/sanity/fetch';
import { HeroPitch, HeroPitchStatic, PitchAchievements, PitchShowcase, type PitchAchievement } from '@/components/home/Pitch';
import { ShowcaseStack } from '@/components/showcase/ShowcaseStack';
import { getFeaturedWorks, resolve } from '@/lib/content';
import { credentials, profile } from '@/data/profile';
import { LensCards } from '@/components/home/LensCards';
import { IndexNav, type IndexItem } from '@/components/home/IndexNav';

/** A principle reads "Name. Sentence." - the name is set apart in the serif. */
function Principle({ t }: { t: { vi: string; en: string; ko: string } }) {
  const split = (x: string) => { const i = x.indexOf('. '); return i > 0 ? { vi: x.slice(0, i + 1), rest: x.slice(i + 2) } : { vi: '', rest: x }; };
  const head = { vi: split(t.vi).vi, en: split(t.en).vi, ko: split(t.ko).vi };
  const rest = { vi: split(t.vi).rest, en: split(t.en).rest, ko: split(t.ko).rest };

  return (
    <>
      <span className="block font-display text-[1.5rem] leading-tight text-ice-100"><L t={head} /></span>
      <span className="mt-2 block"><L t={rest} /></span>
    </>
  );
}

export default async function HomePage() {
  const [featured, home, presets, cmsAch] = await Promise.all([getFeaturedWorks(), getHome(), getPresets(), getCmsAchievements()]);
  const { positioningI18n, statusI18n, aboutI18n, city, lensesI18n, milestonesI18n, philosophyI18n, visionI18n } = home;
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
    { index: '01', label: 'Gallery', labelKey: 'nav.gallery', subKey: 'index.gallery', labelVi: 'Thư viện ảnh', href: '/gallery', preview: { id: 'gallery-preview', src: '/images/gallery-preview.jpg', alt: '', width: 1280, height: 1920, blur: '' }, focus: '50% 35%',
      meta: { vi: 'Thư mục sự kiện theo năm và nhóm đối tác - SSEAYP, Đoàn Thanh niên HVNG, Đường phố & Du hành.', en: 'Event folders indexed by year and partner group - SSEAYP, HVNG Youth Union, Street & Travel.', ko: '연도와 파트너 그룹별 행사 폴더 - SSEAYP, 외교아카데미 청년회, 거리 & 여행.' } },
    { index: '02', label: 'Portfolios', labelKey: 'nav.portfolios', subKey: 'index.portfolios', labelVi: 'Ba ấn bản tương tác', href: '/portfolios', preview: { id: 'portfolio-preview', src: '/images/portfolio-preview.jpg', alt: '', width: 1365, height: 2048, blur: '' }, focus: '50% 35%',
      meta: { vi: 'Project Portfolio, SSEAYP 49 và Nhãn Quan Thế Kỷ - dựng lại cho web, kèm bản PDF gốc.', en: 'Project Portfolio, SSEAYP 49th and Nhãn Quan Thế Kỷ - re-engineered for the web, with original PDFs.', ko: '프로젝트 포트폴리오, SSEAYP 49, 냔 꾸안 테 끼 - 웹용으로 재구성, 원본 PDF 포함.' } },
    { index: '03', label: 'Achievements', labelKey: 'nav.achievements', subKey: 'index.achievements', labelVi: 'Thành tích theo năm học', href: '/achievements', preview: resolve({ id: 'portrait-podium', alt: '' }),
      meta: { vi: 'Lưu trữ lọc theo năm học, học kỳ và lĩnh vực, 2022-2027.', en: 'Filterable archive by academic year, semester and category, 2022-2027.', ko: '학년도, 학기, 분야별로 필터링되는 아카이브, 2022-2027.' } },
    { index: '04', label: 'Collaborate', labelKey: 'nav.collaborate', subKey: 'index.collaborate', labelVi: 'Hợp tác', href: '/collaborate', preview: resolve({ id: 'portrait-camera-2', alt: '' }),
      meta: { vi: 'Ba bước: email, Facebook, chủ đề. Nhận thư xác nhận ngay.', en: 'Three steps: email, Facebook, scope. Instant confirmation email.', ko: '이메일, 페이스북, 주제 3단계. 즉시 확인 메일 발송.' } },
    { index: '05', label: 'Publications', labelKey: 'nav.essays', subKey: 'index.essays', labelVi: 'Ấn phẩm & Nghiên cứu', href: '/essays', preview: { id: 'essays-preview', src: '/images/essays-preview.jpg', alt: '', width: 1365, height: 2048, blur: '' }, focus: '50% 25%',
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

      {/* ─── Featured Works - cinema-archival stack ───────── */}
      <section className="border-t border-hairline pt-20 md:pt-28" aria-labelledby="featured-title">
        <div className="frame">
          <Marker index="(01)" label={<T k="home.featured" />} />
          <h2 id="featured-title" className="display mt-8 text-[clamp(2.75rem,7vw,6.5rem)]">
            <em className="font-[family-name:var(--font-serif-italic)] font-normal tracking-[-0.005em] text-steel-300"><T k="home.nowScreening" /></em>
          </h2>
          <p className="mt-3 ui-label text-[0.6875rem] text-steel-400"><T k="home.reelHint" /></p>
        </div>
        <Suspense fallback={<ShowcaseStack items={featured} label="Featured" ticket={false} />}>
          <PitchShowcase items={featured} presets={presets} label="Featured" />
        </Suspense>
      </section>

      <Suspense fallback={null}>
        <PitchAchievements presets={presets} achievements={pitchAch} />
      </Suspense>

      {/* ─── Dual-lens bio: editorial split-lens bento ─────── */}
      <section className="frame mt-20 border-t border-hairline pt-20 md:mt-28 md:pt-28" aria-labelledby="lens-title">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <Marker index="(02)" label={<T k="home.dualLens" />} />
            <h2 id="lens-title" className="display text-[clamp(2.6rem,5.2vw,5rem)] [text-wrap:balance]"><T k="home.dualTitle" /></h2>
            <p className="max-w-[44ch] text-[1.05rem] leading-relaxed text-ice-300"><L t={{ vi: 'Kết hợp tư duy phân tích định lượng của Kinh tế quốc tế với khả năng kể chuyện thị giác của Truyền thông quốc tế.', en: 'Pairing the quantitative thinking of International Economics with the visual storytelling of International Communications.', ko: '국제경제학의 정량적 사고와 국제커뮤니케이션의 시각적 스토리텔링을 결합합니다.' }} /></p>
          </div>
          <figure className="lg overflow-hidden rounded-[28px] p-2 lg:col-span-7">
            <div className="print relative aspect-[16/10] overflow-hidden rounded-[22px] [&_img]:object-[50%_20%]">
              <Photo media={podium} fill sizes="(min-width: 1024px) 58vw, 100vw" />
            </div>
            <figcaption className="px-3 pb-1 pt-3 ui-label text-[0.6875rem] text-steel-400">Fig. 02 - <L t={{ vi: 'Học viện Ngoại giao Việt Nam', en: 'Diplomatic Academy of Viet Nam', ko: '베트남 외교아카데미' }} /></figcaption>
          </figure>
        </div>

        <LensCards lenses={lensesI18n} />
      </section>

      {/* ─── About & principles ──────────────────────────── */}
      <section className="frame mt-20 border-t border-hairline pt-20 md:mt-28 md:pt-28" aria-labelledby="about-title">
        <Marker index="(03)" label={<T k="home.about" />} />
        <div className="mt-10 grid gap-12 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-7">
            <h2 id="about-title" className="display max-w-[18ch] text-[clamp(2.4rem,5.4vw,5rem)] [text-wrap:balance]"><T k="home.aboutTitle" /></h2>
            <div className="mt-10 max-w-[60ch] space-y-5">
              {aboutI18n.slice(0, 2).map((p) => (
                <p key={p.en} className="prose-ice text-[1.0625rem] leading-relaxed"><L t={p} /></p>
              ))}
            </div>
          </div>
          <figure className="md:col-span-5">
            <div className="print relative aspect-[4/5] overflow-hidden rounded-[22px]">
              <Photo media={about} fill sizes="(min-width: 768px) 38vw, 100vw" />
            </div>
            <figcaption className="mt-4 max-w-[44ch] font-display text-[1.1rem] leading-snug text-ice-300"><L t={visionI18n} /></figcaption>
          </figure>
        </div>

        <h3 className="eyebrow mt-20 md:mt-24"><T k="home.philosophy" /></h3>
        <ol className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {philosophyI18n.slice(0, 3).map((p, i) => (
            <li key={p.en} className="border-t border-hairline pt-5">
              <span className="ui-label text-[0.6875rem] text-steel-400">{String(i + 1).padStart(2, '0')}</span>
              <p className="mt-3 text-[1.05rem] leading-relaxed text-ice-300"><Principle t={p} /></p>
            </li>
          ))}
        </ol>
      </section>

      {/* ─── Selected milestones ─────────────────────────── */}
      <section className="frame mt-20 border-t border-hairline pt-20 md:mt-28 md:pt-28" aria-labelledby="milestones-title">
        <Marker index="(04)" label={<T k="home.milestones" />} />
        <h2 id="milestones-title" className="sr-only"><T k="home.milestones" /></h2>
        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {milestonesI18n.map((m) => (
            <li key={m.year} className="border-t border-hairline pt-5">
              <p className="display text-4xl">{m.year}</p>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-ice-300"><L t={m.text} /></p>
            </li>
          ))}
        </ol>
        <dl className="mt-14 grid grid-cols-2 gap-6 md:grid-cols-4">
          {credentials.map((c) => (
            <div key={c.label} className="rounded-[20px] border border-hairline p-5">
              <dt className="ui-label text-[0.625rem] text-steel-300">{credentialLabels[c.label] ? <L t={credentialLabels[c.label]} /> : c.label}</dt>
              <dd className="mt-3 font-display font-medium text-4xl text-ice-100">{credentialValues[c.value] ? <L t={credentialValues[c.value]} /> : c.value}</dd>
              <dd className="mt-1 text-[0.8rem] text-steel-400">{credentialValues[c.year] ? <L t={credentialValues[c.year]} /> : c.year}</dd>
            </div>
          ))}
        </dl>
        <Link href="/achievements" className="mt-12 inline-flex min-h-11 items-center gap-3 rounded-full border border-white/15 px-6 ui-label text-[0.6875rem] text-ice-100 transition-colors hover:border-white/40">
          <T k="home.fullArchive" />
        </Link>
      </section>

      {/* ─── Explore next: the site directory, as a closing index (the navbar covers the top of the page) ─── */}
      <section className="frame mt-20 border-t border-hairline pt-16 md:mt-28 md:pt-20" aria-labelledby="index-title">
        <div className="mb-6 flex items-end justify-between">
          <h2 id="index-title" className="eyebrow"><T k="home.index" /></h2>
          <p className="hidden ui-label text-[0.625rem] text-steel-400 md:block"><T k="home.hover" /></p>
        </div>
        <IndexNav items={index} />
      </section>
    </>
  );
}
