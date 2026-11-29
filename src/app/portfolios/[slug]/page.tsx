import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCaseStudies, getCaseStudy } from '@/sanity/fetch';
import { CaseStudyView } from '@/components/caseStudy/CaseStudyView';

/** Studio case studies. The three flagship editions keep their own static routes, which take precedence. */
export async function generateStaticParams() {
  const all = await getCaseStudies();
  // Cache Components needs at least one param; a placeholder 404s if Studio has none yet.
  return (all.length ? all.map((c) => c.slug) : ['_']).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<'/portfolios/[slug]'>): Promise<Metadata> {
  const c = await getCaseStudy((await params).slug);
  if (!c) return {};
  return { title: `${c.title.vi ?? c.slug} - Brian`, description: c.summary?.vi };
}

export default async function CaseStudyPage({ params }: PageProps<'/portfolios/[slug]'>) {
  const c = await getCaseStudy((await params).slug);
  if (!c) notFound();
  return <CaseStudyView study={c} />;
}
