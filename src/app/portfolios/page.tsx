import type { Metadata } from 'next';
import { ShowcaseStack } from '@/components/showcase/ShowcaseStack';
import { getEditionShowcase } from '@/lib/content';
import Link from 'next/link';
import { L, T } from '@/components/i18n/LanguageProvider';
import { getCaseStudies } from '@/sanity/fetch';

export const metadata: Metadata = {
  title: 'Portfolios',
  description: 'Three interactive web editions re-engineered from Nguyễn Nhật Minh’s print portfolios, with original PDFs.',
};

export default async function PortfoliosPage() {
  const items = getEditionShowcase();
  const cases = await getCaseStudies();
  return (
    <>
      <header className="frame grid gap-6 pt-12 md:grid-cols-12 md:pt-20">
        <p className="eyebrow md:col-span-12"><T k="port.kicker" /></p>
        <h1 className="display text-[clamp(3.5rem,11vw,10rem)] md:col-span-9"><T k="port.title" /></h1>
        <p className="prose-ice self-end md:col-span-3"><T k="port.lede" /></p>
      </header>
      <ShowcaseStack items={items} label="Editions" priorityFirst />
      {cases.length > 0 && (
        <section className="frame mt-16" aria-labelledby="cases-title">
          <h2 id="cases-title" className="eyebrow"><L t={{ vi: 'Case study', en: 'Case studies', ko: '케이스 스터디' }} /></h2>
          <ol className="mt-6 border-t border-white/[0.06]">
            {cases.map((c, i) => (
              <li key={c.slug} className="border-b border-white/[0.06]">
                <Link href={`/portfolios/${c.slug}`} className="group grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-baseline gap-4 py-6">
                  <span className="ui-label text-[0.625rem] tabular-nums text-steel-400">{String(i + 1).padStart(2, '0')}</span>
                  <span className="display text-[clamp(1.75rem,4vw,3rem)] transition-transform duration-500 group-hover:translate-x-1"><L t={{ vi: c.title.vi ?? c.slug, en: c.title.en || c.title.vi || c.slug, ko: c.title.ko || c.title.en || c.title.vi || c.slug }} /></span>
                  <span className="ui-label text-[0.625rem] text-steel-400">{c.year}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}
