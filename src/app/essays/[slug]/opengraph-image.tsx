import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';
import { getEssay } from '@/sanity/fetch';

export const alt = 'Bài viết của Nguyễn Nhật Minh';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = await getEssay(slug).catch(() => null);
  return ogImage({
    index: '05',
    section: e?.type === 'research' ? 'Research' : 'Publications',
    title: e?.title.vi ?? 'Publications & Research',
    subtitle: e?.subtitle?.vi ?? e?.publication,
    path: `/essays/${slug}`,
    cover: e?.cover?.src,
  });
}
