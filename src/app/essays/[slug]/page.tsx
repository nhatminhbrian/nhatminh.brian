import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Photo } from '@/components/Photo';
import { Colophon, CopyCitation, EssayBody, Lx, MagazineBody, ReadingMode, ReadingProgress } from '@/components/essays/EssayParts';
import { TypePill } from '@/components/essays/PublicationIndex';
import { getEssay, getEssays, type Essay } from '@/sanity/fetch';

export async function generateStaticParams() {
  const all = await getEssays();
  // Cache Components needs at least one param; a placeholder 404s if Studio has none yet.
  return (all.length ? all.map((e) => e.slug) : ['_']).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<'/essays/[slug]'>): Promise<Metadata> {
  const e = await getEssay((await params).slug);
  if (!e) return {};
  return { title: `${e.title.vi ?? e.slug}`, description: (e.type === 'research' ? e.abstract?.vi : undefined) ?? e.excerpt?.vi };
}

const FALLBACK = { vi: 'Toàn văn bài viết sẽ sớm được cập nhật.', en: 'The full text will be published here soon.', ko: '전문이 곧 게재됩니다.' };

function Byline({ e, date }: { e: Essay; date: string }) {
  return (
    <p className="mt-8 flex flex-wrap justify-center gap-x-4 gap-y-1 ui-label text-[0.6875rem] text-steel-400">
      <span>{['Nguyễn Nhật Minh', ...e.coAuthors].join(', ')}</span>
      {e.publication && <span>{e.publication}</span>}
      {date && <span>{date}</span>}
      {e.readingTime ? <span>{e.readingTime} min</span> : null}
    </p>
  );
}

function Original({ url }: { url?: string }) {
  if (!url) return null;
  return (
    <p className="mt-14 border-t border-white/[0.06] pt-6">
      <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center ui-label text-[0.6875rem] text-ice-100 underline-offset-4 hover:underline">
        <Lx v={{ vi: 'Đọc bản gốc', en: 'Read the original', ko: '원문 읽기' }} /> ↗
      </a>
    </p>
  );
}

export default async function EssayPage({ params }: PageProps<'/essays/[slug]'>) {
  const e = await getEssay((await params).slug);
  if (!e) notFound();
  const date = e.publishedDate ? e.publishedDate.split('-').slice(0, 2).reverse().join('/') : '';
  const back = (
    <nav className="eyebrow">
      <Link href="/essays" className="inline-flex min-h-11 items-center hover:text-ice-100">← (05) <Lx v={{ vi: 'Ấn phẩm', en: 'Publications', ko: '출판물' }} /></Link>
    </nav>
  );

  if (e.type === 'research') {
    const pdf = e.pdfUrl ?? e.externalUrl;
    return (
      <article className="pb-32">
        <ReadingProgress />
        <header className="frame mx-auto max-w-4xl pb-12 pt-10 text-center md:pt-16">
          {back}
          <div className="mt-8 flex justify-center"><TypePill type="research" /></div>
          <h1 className="display mt-6 text-[clamp(2.25rem,5.5vw,4.5rem)] [text-wrap:balance]"><Lx v={e.title} /></h1>
          {e.subtitle && <p className="mt-4 font-[family-name:var(--font-serif-italic)] text-2xl italic text-steel-300"><Lx v={e.subtitle} /></p>}
          <Byline e={e} date={date} />
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {pdf && (
              <a href={pdf} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ice-100 px-6 text-[13px] font-medium text-night-950 transition-colors hover:bg-white">
                <Lx v={{ vi: 'Tải toàn văn (PDF)', en: 'Download Full Paper (PDF)', ko: '논문 전문 다운로드 (PDF)' }} /> ↓
              </a>
            )}
            {e.citationApa && <CopyCitation text={e.citationApa} />}
          </div>
        </header>

        <div className="frame mx-auto grid max-w-5xl gap-4 md:grid-cols-2">
          {e.abstract && (
            <section className="research-card md:col-span-2">
              <h2 className="research-k"><Lx v={{ vi: 'Tóm tắt', en: 'Abstract', ko: '초록' }} /></h2>
              <p className="font-display text-[1.2rem] leading-relaxed text-ice-100 md:text-[1.35rem]"><Lx v={e.abstract} /></p>
            </section>
          )}
          {e.methodology && (
            <section className="research-card">
              <h2 className="research-k"><Lx v={{ vi: 'Phương pháp & Dữ liệu', en: 'Methodology & Dataset', ko: '방법론 및 데이터' }} /></h2>
              <p className="whitespace-pre-line text-[15px] leading-relaxed text-ice-300"><Lx v={e.methodology} /></p>
            </section>
          )}
          {e.keyFindings.length > 0 && (
            <section className={`research-card ${e.methodology ? '' : 'md:col-span-2'}`}>
              <h2 className="research-k"><Lx v={{ vi: 'Phát hiện chính', en: 'Key Findings', ko: '주요 결과' }} /></h2>
              <ol className="grid gap-4">
                {e.keyFindings.map((f, i) => (
                  <li key={i} className="grid grid-cols-[2rem_1fr] gap-2 text-[15px] leading-relaxed text-ice-100">
                    <span className="font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[12px] text-[#38BDF8]">{String(i + 1).padStart(2, '0')}</span>
                    <span><Lx v={f} /></span>
                  </li>
                ))}
              </ol>
            </section>
          )}
          {e.citationApa && (
            <section className="research-card md:col-span-2">
              <h2 className="research-k">APA</h2>
              <p className="font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[13px] leading-relaxed text-ice-300">{e.citationApa}</p>
            </section>
          )}
        </div>

        <div className="frame mx-auto mt-20 max-w-[42rem]">
          <p className="eyebrow mb-8"><Lx v={{ vi: 'Toàn văn & ghi chú', en: 'Full paper & notes', ko: '전문 및 노트' }} /></p>
          <EssayBody body={e.body} fallback={e.excerpt ?? FALLBACK} photos={e.photos} dropCap={false} />
          <Original url={e.pdfUrl ? e.externalUrl : undefined} />
        </div>
      </article>
    );
  }

  // editorial: an estuary-magazine spread (after Tạp chí Cửa Sông / Estuaries Magazine): aerial delta cover with a
  // script masthead, a charcoal band for rubric + headline, the essay on warm paper, a dark colophon band.
  const rubric = e.rubric || 'Tản văn | Editorial essay';
  const [magVi, magRest = ''] = (e.publication ?? 'Brian. Journal').split(' / ');
  const [magEn, issueFromPub] = magRest.split(/\s+-\s+/);
  const issue = e.issue || issueFromPub;
  const sans = 'font-sans text-[13px]';
  return (
    <article className="estuary pb-0">
      <ReadingProgress />
      {/* cover: aerial river-delta with the magazine's script masthead */}
      <header className="estuary-cover relative isolate overflow-hidden">
        {e.cover ? (
          <div className="absolute inset-0 -z-10"><Photo media={e.cover} fill priority sizes="100vw" /></div>
        ) : (
          <svg aria-hidden viewBox="0 0 1600 700" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 -z-10 h-full w-full">
            <defs>
              <linearGradient id="est-land" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2f4a2c" /><stop offset="0.55" stopColor="#3d5634" /><stop offset="1" stopColor="#24361f" /></linearGradient>
              <linearGradient id="est-water" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8a7350" /><stop offset="0.5" stopColor="#9c8460" /><stop offset="1" stopColor="#6f5c40" /></linearGradient>
              <pattern id="est-fields" width="46" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)"><rect width="46" height="34" fill="none" stroke="#1f2e1b" strokeOpacity="0.35" strokeWidth="1.2" /><rect x="4" y="4" width="20" height="12" fill="#4d6a40" fillOpacity="0.35" /></pattern>
            </defs>
            <rect width="1600" height="700" fill="url(#est-land)" />
            <rect width="1600" height="700" fill="url(#est-fields)" />
            <path d="M-40 640 C 180 560, 260 420, 470 420 S 760 520, 900 380 S 1080 120, 1300 150 S 1560 90, 1680 40" fill="none" stroke="url(#est-water)" strokeWidth="64" strokeLinecap="round" />
            <path d="M900 380 C 960 470, 1080 540, 1240 560 S 1500 640, 1680 610" fill="none" stroke="url(#est-water)" strokeWidth="30" strokeLinecap="round" opacity="0.9" />
            <path d="M470 420 C 420 300, 300 220, 120 180" fill="none" stroke="#8a7350" strokeWidth="18" strokeLinecap="round" opacity="0.8" />
          </svg>
        )}
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(70%_70%_at_50%_45%,rgb(0_0_0/0.15),rgb(0_0_0/0.55))]" />
        <div className="frame flex min-h-[clamp(320px,52vh,560px)] flex-col items-center justify-center py-16 text-center">
          <p className={`${sans} text-white/80`}>{magEn || 'Estuaries Magazine'}{issue ? ` · ${issue}` : ''}</p>
          <p className="estuary-script mt-3 text-[clamp(3.2rem,10vw,7.5rem)] leading-[1.02] text-white">{magVi}</p>
        </div>
      </header>

      {/* charcoal band: rubric | headline | standfirst | byline */}
      <section className="estuary-band">
        <div className="frame mx-auto max-w-5xl py-10 md:py-14">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {back}
            <ReadingMode />
          </div>
          <div className="estuary-rule mt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pb-3">
            <h2 className="font-[family-name:var(--font-serif-italic)] text-[clamp(1.35rem,2.2vw,1.75rem)] font-semibold text-white">{rubric}</h2>
            <p className={`${sans} flex gap-x-5 text-white/65`}>{date && <span>{date}</span>}{e.readingTime ? <span>{e.readingTime} min read</span> : null}</p>
          </div>
          <h1 className="mt-10 font-display text-[clamp(2.4rem,6.2vw,5rem)] leading-[1.02] tracking-[-0.01em] text-white [text-wrap:balance]"><Lx v={e.title} /></h1>
          {e.subtitle && <p className="mt-6 max-w-[48ch] font-[family-name:var(--font-serif-italic)] text-[clamp(1.25rem,2.2vw,1.6rem)] italic leading-snug text-white/75"><Lx v={e.subtitle} /></p>}
          <p className={`${sans} mt-8 text-white/70`}>
            <Lx v={{ vi: 'Bài và ảnh', en: 'Words and photographs', ko: '글과 사진' }} /> <span className="text-white">{['Nguyễn Nhật Minh', ...e.coAuthors].join(', ')}</span>
            {e.place && <><span aria-hidden className="mx-2">·</span>{e.place}</>}
          </p>
        </div>
      </section>

      {/* the essay on warm paper */}
      <section className="estuary-paper">
        <div className="frame py-14 md:py-20">
          <MagazineBody slug={e.slug} body={e.body} fallback={e.excerpt ?? FALLBACK} pullQuotes={e.pullQuotes} plates={[...e.plates, ...e.photos.map((p) => ({ ...p, layout: (p.height > p.width ? 'portrait' : 'wide') as 'portrait' | 'wide' }))]} />
          <Colophon publication={e.publication} issue={e.issue} date={date} />
          <div className="mx-auto max-w-[64ch]"><Original url={e.externalUrl} /></div>
        </div>
      </section>
    </article>
  );
}
