import type { Metadata } from 'next';
import Link from 'next/link';
import { Lx } from '@/components/essays/EssayParts';
import { getEssays } from '@/sanity/fetch';

export const metadata: Metadata = { title: 'Essays - Brian', description: 'First-person essays and field notes by Nguyễn Nhật Minh.' };

const fmt = (d?: string) => (d ? d.split('-').slice(0, 2).reverse().join('/') : '');

export default async function EssaysPage() {
  const essays = await getEssays();
  return (
    <>
      <header className="frame grid gap-6 pb-12 pt-12 md:grid-cols-12 md:pt-20">
        <p className="eyebrow md:col-span-12">(05) - <Lx v={{ vi: 'Tiểu luận', en: 'Essays', ko: '에세이' }} /></p>
        <h1 className="display text-[clamp(3.25rem,10vw,9rem)] md:col-span-9">
          <Lx v={{ vi: 'Ghi chép', en: 'Field notes', ko: '현장 노트' }} />
        </h1>
        <p className="prose-ice self-end md:col-span-3">
          <Lx v={{ vi: 'Những bài viết ở ngôi thứ nhất - về nơi mình lớn lên, những người mình gặp và điều mình học được.', en: 'First-person writing - about where I grew up, the people I met and what I learned.', ko: '1인칭으로 쓴 글 - 내가 자란 곳, 만난 사람들, 그리고 배운 것들.' }} />
        </p>
      </header>
      <section className="frame">
        {essays.length === 0 ? (
          <p className="border-t border-white/[0.06] py-16 text-steel-400"><Lx v={{ vi: 'Bài viết đầu tiên sắp ra mắt.', en: 'The first essay is on its way.', ko: '첫 에세이가 곧 공개됩니다.' }} /></p>
        ) : (
          <ol className="border-t border-white/[0.06]">
            {essays.map((e, i) => (
              <li key={e.slug} className="border-b border-white/[0.06]">
                <Link href={`/essays/${e.slug}`} className="group grid gap-3 py-10 md:grid-cols-12 md:gap-6">
                  <span className="ui-label text-[0.625rem] tabular-nums text-steel-400 md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
                  <span className="md:col-span-8">
                    <span className="display block text-[clamp(1.9rem,4vw,3.25rem)] text-ice-100 transition-transform duration-500 group-hover:translate-x-1"><Lx v={e.title} /></span>
                    {e.subtitle && <span className="mt-2 block font-[family-name:var(--font-serif-italic)] text-xl italic text-steel-300"><Lx v={e.subtitle} /></span>}
                    {e.excerpt && <span className="prose-ice mt-4 block max-w-[60ch]"><Lx v={e.excerpt} /></span>}
                  </span>
                  <span className="grid content-start gap-1 ui-label text-[0.625rem] text-steel-400 md:col-span-3 md:text-right">
                    {e.publication && <span>{e.publication}</span>}
                    <span>{fmt(e.publishedDate)}{e.readingTime ? ` · ${e.readingTime} min` : ''}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
