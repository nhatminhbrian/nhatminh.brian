import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Photo } from '@/components/Photo';
import { EssayBody, Lx, ReadingProgress } from '@/components/essays/EssayParts';
import { getEssay, getEssays } from '@/sanity/fetch';

export async function generateStaticParams() {
  const all = await getEssays();
  // Cache Components needs at least one param; a placeholder 404s if Studio has none yet.
  return (all.length ? all.map((e) => e.slug) : ['_']).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<'/essays/[slug]'>): Promise<Metadata> {
  const e = await getEssay((await params).slug);
  if (!e) return {};
  return { title: `${e.title.vi ?? e.slug} - Brian`, description: e.excerpt?.vi };
}

export default async function EssayPage({ params }: PageProps<'/essays/[slug]'>) {
  const e = await getEssay((await params).slug);
  if (!e) notFound();
  const date = e.publishedDate ? e.publishedDate.split('-').slice(0, 2).reverse().join('/') : '';
  return (
    <article className="pb-32">
      <ReadingProgress />
      <header className="frame mx-auto max-w-3xl pb-10 pt-12 text-center md:pt-20">
        <nav className="eyebrow"><Link href="/essays" className="hover:text-ice-100">(05) <Lx v={{ vi: 'Tiểu luận', en: 'Essays', ko: '에세이' }} /></Link></nav>
        <h1 className="display mt-8 text-[clamp(2.5rem,6vw,5rem)] [text-wrap:balance]"><Lx v={e.title} /></h1>
        {e.subtitle && <p className="mt-4 font-[family-name:var(--font-serif-italic)] text-2xl italic text-steel-300"><Lx v={e.subtitle} /></p>}
        <p className="mt-8 flex flex-wrap justify-center gap-x-4 gap-y-1 ui-label text-[0.625rem] text-steel-400">
          <span>Nguyễn Nhật Minh</span>
          {e.publication && <span>{e.publication}</span>}
          {date && <span>{date}</span>}
          {e.readingTime ? <span>{e.readingTime} min</span> : null}
        </p>
      </header>
      {e.cover && (
        <div className="frame mx-auto mb-14 max-w-5xl">
          <div className="print relative aspect-[16/9]"><Photo media={e.cover} fill sizes="(min-width: 1024px) 64rem, 100vw" /></div>
        </div>
      )}
      <div className="frame mx-auto max-w-[42rem]">
        <EssayBody body={e.body} fallback={e.excerpt ?? { vi: 'Toàn văn bài viết sẽ sớm được cập nhật.', en: 'The full text will be published here soon.', ko: '전문이 곧 게재됩니다.' }} />
        {e.externalUrl && (
          <p className="mt-14 border-t border-white/[0.06] pt-6">
            <a href={e.externalUrl} target="_blank" rel="noopener noreferrer" className="ui-label text-[0.6875rem] text-ice-100 underline-offset-4 hover:underline">
              <Lx v={{ vi: 'Đọc bản gốc', en: 'Read the original', ko: '원문 읽기' }} /> ↗
            </a>
          </p>
        )}
      </div>
    </article>
  );
}
