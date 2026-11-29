import type { Metadata } from 'next';
import { Lx } from '@/components/essays/EssayParts';
import { PublicationIndex } from '@/components/essays/PublicationIndex';
import { getEssays } from '@/sanity/fetch';

export const metadata: Metadata = {
  title: 'Publications & Research - Brian',
  description: 'Selected photography magazine features, cultural essays and empirical economics research by Nguyễn Nhật Minh.',
};

const fmt = (d?: string) => (d ? d.split('-').slice(0, 2).reverse().join('/') : '');

export default async function EssaysPage() {
  const essays = await getEssays();
  const rows = essays.map((e) => ({
    slug: e.slug, type: e.type, title: e.title, subtitle: e.subtitle, excerpt: e.excerpt,
    publication: e.publication, date: fmt(e.publishedDate), readingTime: e.readingTime, cover: e.cover,
  }));
  return (
    <>
      <header className="frame grid gap-6 pb-10 pt-12 md:grid-cols-12 md:pb-14 md:pt-20">
        <p className="eyebrow md:col-span-12">(05) - <Lx v={{ vi: 'Ấn phẩm', en: 'Publications', ko: '출판물' }} /></p>
        <h1 className="display text-[clamp(2.75rem,8.5vw,8rem)] [text-wrap:balance] md:col-span-9">
          <Lx v={{ vi: 'Ấn phẩm & Nghiên cứu', en: 'Publications & Research', ko: '출판 및 연구' }} />
        </h1>
        <p className="self-end font-[family-name:var(--font-serif-italic)] text-xl italic leading-snug text-steel-300 md:col-span-3">
          <Lx
            v={{
              vi: 'Những bài viết tạp chí nhiếp ảnh, tản văn văn hóa và công trình nghiên cứu khoa học được chọn lọc.',
              en: 'Selected photography magazine features, cultural essays, and empirical economics research.',
              ko: '사진 매거진 기고문, 문화 에세이 및 국제경제 학술 연구 아카이브.',
            }}
          />
        </p>
      </header>
      <section className="frame">
        <PublicationIndex rows={rows} />
      </section>
    </>
  );
}
