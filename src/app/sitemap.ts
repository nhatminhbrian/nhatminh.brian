import type { MetadataRoute } from 'next';
import { getFolderSlugs } from '@/lib/content';
import { getCaseStudies, getEssays } from '@/sanity/fetch';

const SITE = 'https://nhatminhbrian.vercel.app';

/** Sơ đồ trang cho Google: các mục chính và từng album, bài viết, dự án. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fixed: MetadataRoute.Sitemap = [
    { url: SITE, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE}/cv`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITE}/portfolios`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE}/gallery`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE}/achievements`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE}/essays`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE}/collaborate`, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${SITE}/portfolios/sseayp`, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${SITE}/portfolios/project`, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${SITE}/portfolios/nhan-quan-the-ky`, changeFrequency: 'yearly', priority: 0.6 },
  ];
  const [folders, essays, studies] = await Promise.all([
    getFolderSlugs().catch(() => [] as string[]),
    getEssays().catch(() => []),
    getCaseStudies().catch(() => []),
  ]);
  return [
    ...fixed,
    ...folders.map((s) => ({ url: `${SITE}/gallery/${s}`, changeFrequency: 'yearly' as const, priority: 0.5 })),
    ...essays.map((e) => ({ url: `${SITE}/essays/${e.slug}`, changeFrequency: 'yearly' as const, priority: 0.6 })),
    ...studies.map((c) => ({ url: `${SITE}/portfolios/${c.slug}`, changeFrequency: 'yearly' as const, priority: 0.6 })),
  ];
}
