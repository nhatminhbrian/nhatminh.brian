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

  // editorial: print-journal opener (masthead rules, headline, standfirst, byline strip) + magazine body
  const mono = 'font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[11px] uppercase tracking-[0.16em]';
  const rubric = e.rubric || 'Tản văn / Editorial essay';
  return (
    <article className="pb-32">
      <ReadingProgress />
      <header className="frame mx-auto max-w-4xl pb-12 pt-8 md:pt-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {back}
          <ReadingMode />
        </div>
        <div className={`mag-rule mt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 py-3 text-steel-300 ${mono}`}>
          <span className="text-ice-100">{rubric}</span>
          <span className="order-last w-full text-center md:order-none md:w-auto md:flex-1">{[e.publication, e.issue].filter(Boolean).join(' · ') || 'Brian. Journal'}</span>
          <span className="flex gap-x-6">{date && <span>{date}</span>}{e.readingTime ? <span>{e.readingTime} min read</span> : null}</span>
        </div>
        <h1 className="mt-10 text-center font-display text-[clamp(2.6rem,7vw,5.6rem)] font-normal leading-[0.98] tracking-[-0.01em] text-white [text-wrap:balance]"><Lx v={e.title} /></h1>
        {e.subtitle && <p className="mx-auto mt-6 max-w-[46ch] text-center font-[family-name:var(--font-serif-italic)] text-[clamp(1.25rem,2.2vw,1.6rem)] italic leading-snug text-steel-300 [text-wrap:balance]"><Lx v={e.subtitle} /></p>}
        <p className={`mag-rule mx-auto mt-10 flex max-w-[64ch] flex-wrap justify-center gap-x-3 gap-y-1 py-3 text-steel-300 ${mono}`}>
          <span><Lx v={{ vi: 'Bởi', en: 'By', ko: '글' }} /> <span className="text-ice-100">{['Nguyễn Nhật Minh', ...e.coAuthors].join(', ')}</span></span>
          {e.place && <><span aria-hidden>·</span><span>{e.place}</span></>}
        </p>
      </header>
      {e.cover && (
        <div className="frame mx-auto mb-16 max-w-5xl">
          <div className="relative outline outline-1 -outline-offset-1 outline-white/10" style={{ aspectRatio: `${e.cover.width} / ${e.cover.height}` }}><Photo media={e.cover} fill priority sizes="(min-width: 1024px) 64rem, 100vw" /></div>
        </div>
      )}
      <div className="frame">
        <MagazineBody slug={e.slug} body={e.body} fallback={e.excerpt ?? FALLBACK} pullQuotes={e.pullQuotes} plates={[...e.plates, ...e.photos.map((p) => ({ ...p, layout: (p.height > p.width ? 'portrait' : 'wide') as 'portrait' | 'wide' }))]} />
        <Colophon publication={e.publication} issue={e.issue} date={date} />
        <div className="mx-auto max-w-[64ch]"><Original url={e.externalUrl} /></div>
      </div>
    </article>
  );
}
