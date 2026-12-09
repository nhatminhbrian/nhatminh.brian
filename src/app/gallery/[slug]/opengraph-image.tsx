import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';
import { getFolderBySlug } from '@/lib/content';

export const alt = 'Album ảnh của Brian';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = (await getFolderBySlug(slug).catch(() => null))?.folder;
  return ogImage({
    index: '01',
    section: 'Gallery',
    title: f?.title ?? 'Gallery',
    subtitle: f ? [f.organization, f.year].filter(Boolean).join(' · ') : undefined,
    path: `/gallery/${slug}`,
    cover: f?.coverImage.src,
  });
}
