import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';
import { getCaseStudy } from '@/sanity/fetch';

export const alt = 'Dự án của Nguyễn Nhật Minh';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await getCaseStudy(slug).catch(() => null);
  return ogImage({
    index: '02',
    section: 'Case study',
    title: c?.title.vi ?? 'Portfolios',
    subtitle: c?.summary?.vi,
    path: `/portfolios/${slug}`,
    cover: c?.cover?.src,
  });
}
