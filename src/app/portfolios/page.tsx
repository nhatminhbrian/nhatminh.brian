import type { Metadata } from 'next';
import { ShowcaseStack } from '@/components/showcase/ShowcaseStack';
import { getEditionShowcase } from '@/lib/content';
import Link from 'next/link';
import { L, T } from '@/components/i18n/LanguageProvider';
import { getCaseStudies } from '@/sanity/fetch';
import { WEB_PROJECTS } from '@/data/webProjects';
import { WebProjectShowcase } from '@/components/portfolios/WebProjectShowcase';

export const metadata: Metadata = {
  title: 'Portfolios',
  description: 'Interactive web editions of Nguyễn Nhật Minh’s print portfolios, plus live web products such as the Chạm Tà Di Sản 3D áo dài museum.',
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
      <ShowcaseStack items={items} label="Editions" priorityFirst headingLevel={2} />
      <section className="frame mt-20 md:mt-28" aria-labelledby="web-title">
        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-hairline pt-10 md:pt-14">
          <h2 id="web-title" className="display text-[clamp(2.25rem,5vw,4rem)]"><L t={{ vi: 'Sản phẩm web', en: 'Web products', ko: '웹 프로덕트' }} /></h2>
          <p className="max-w-[40ch] text-[0.95rem] leading-relaxed text-ice-300"><L t={{ vi: 'Website tôi tự thiết kế và lập trình cho môn học, mở được ngay trên trình duyệt.', en: 'Websites I designed and coded for my courses. Each one runs in the browser.', ko: '수업을 위해 직접 디자인하고 개발한 웹사이트로, 브라우저에서 바로 열 수 있습니다.' }} /></p>
        </div>
        <div className="mt-8 space-y-10">
          {WEB_PROJECTS.map((p, i) => <WebProjectShowcase key={p.slug} project={p} index={i} />)}
        </div>
      </section>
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
