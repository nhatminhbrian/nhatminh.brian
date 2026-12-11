import { ShareButton } from '@/components/ShareButton';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Photo } from '@/components/Photo';
import { Colophon, CopyCitation, EssayBody, Lx, MagazineBody, ReadingMode, ReadingProgress } from '@/components/essays/EssayParts';
import { TypePill } from '@/components/essays/PublicationIndex';
import { getEssay, getEssays, type Essay } from '@/sanity/fetch';
import { PortfolioLightbox } from '@/components/portfolios/stage/PortfolioLightbox';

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
            <ShareButton className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/15 px-5 text-[13px] text-ice-100 transition-colors hover:border-white/35" label="Share" copiedLabel="Link copied" />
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
                    <span className="font-sans tabular-nums text-[12px] text-[#38BDF8]">{String(i + 1).padStart(2, '0')}</span>
                    <span><Lx v={f} /></span>
                  </li>
                ))}
              </ol>
            </section>
          )}
          {e.citationApa && (
            <section className="research-card md:col-span-2">
              <h2 className="research-k">APA</h2>
              <p className="font-sans tabular-nums text-[13px] leading-relaxed text-ice-300">{e.citationApa}</p>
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

  // editorial: the Cửa Sông print layout, made for the web. Full-bleed opener photo with the issue line in a slate
  // bar, terracotta serif headline on paper, sans body with bold lead-ins, floated / bleeding plates, teal author box.
  // Studio convention for short labels: "vi | en | ko"
  const loc3 = (v: string) => { const [vi, en = vi, ko = en] = v.split(/\s+\|\s+/); return { vi, en, ko }; };
  const rubric = loc3(e.rubric || 'Tản văn | Editorial essay | 에세이');
  const place = e.place ? loc3(e.place) : null;
  const mins = { vi: `${e.readingTime} phút đọc`, en: `${e.readingTime} min read`, ko: `${e.readingTime}분 읽기` };
  const [magVi, magRest = ''] = (e.publication ?? 'Brian. Journal').split(' / ');
  const [magEn, issueFromPub] = magRest.split(/\s+-\s+/);
  const issue = e.issue || issueFromPub;
  const sans = 'font-sans text-[13px]';
  const year = e.publishedDate?.slice(0, 4);
  return (
    <article className="estuary pb-0">
      <ReadingProgress />
      <PortfolioLightbox label={e.title.vi ?? e.slug} />
      <div className="estuary-bar">
        <div className="frame flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
          {back}
          <p className={`${sans} hidden text-white/75 md:block`}><span className="estuary-script mr-2 text-[1.35rem] text-[#e7b48c]">{magVi}</span>{magEn}{issue ? ` · ${issue}` : ''}</p>
          <ReadingMode />
        </div>
      </div>

      {e.cover && (
        <header className="relative h-[clamp(320px,62vh,680px)] overflow-hidden bg-[#1c2a24]">
          <Photo media={e.cover} fill priority sizes="100vw" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent" />
          {(place || year) && <p className="estuary-script absolute bottom-5 left-[var(--gutter)] text-[clamp(1.25rem,2.4vw,1.9rem)] lowercase text-white/90">{place ? <Lx v={{ vi: place.vi.split(',')[0], en: place.en.split(',')[0], ko: place.ko.split(',')[0] }} /> : year}</p>}
        </header>
      )}

      <section className="estuary-paper">
        <div className="frame pb-16 pt-12 md:pb-24 md:pt-16">
          <header className="mx-auto max-w-3xl text-center">
            <p className={`${sans} uppercase tracking-[0.06em] text-[#7a6f62]`}><Lx v={rubric} />{date ? ` · ${date}` : ''}{e.readingTime ? <> · <Lx v={mins} /></> : null}</p>
            <h1 className="estuary-title mt-5 text-[clamp(2.4rem,6vw,4.6rem)] leading-[1.04] [text-wrap:balance]"><Lx v={e.title} /></h1>
            {e.subtitle && <p className="mx-auto mt-4 max-w-[46ch] font-sans text-[15px] italic text-[#3d3a35]"><Lx v={e.subtitle} /></p>}
            <p className="mt-3 font-sans text-[15px] font-semibold text-[#1c1b19]">{e.coAuthors.length ? ['Nguyễn Nhật Minh', ...e.coAuthors].join(', ') : 'Brian'}</p>
            <ShareButton className={`${sans} mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-[#1c1b19]/20 px-4 uppercase tracking-[0.06em] text-[#3d3a35] transition-colors hover:border-[#1c1b19]/50`} label="Share" copiedLabel="Link copied" />
          </header>
          <div className="mt-12 md:mt-16">
            <MagazineBody slug={e.slug} body={e.body} fallback={e.excerpt ?? FALLBACK} pullQuotes={e.pullQuotes} plates={[...e.plates, ...e.photos.map((p) => ({ ...p, layout: (p.height > p.width ? 'portrait' : 'wide') as 'portrait' | 'wide' }))]} />
          </div>
          <Colophon publication={e.publication} issue={e.issue} date={date} />
          <div className="mx-auto max-w-[64ch]"><Original url={e.externalUrl} /></div>
        </div>
      </section>
    </article>
  );
}
