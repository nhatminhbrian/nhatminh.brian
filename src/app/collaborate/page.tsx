import type { Metadata } from 'next';
import Link from 'next/link';
import { CollaborateFlow } from '@/components/collaborate/CollaborateFlow';
import { FloatingShowcase, type MiniWork } from '@/components/collaborate/FloatingShowcase';
import { Lx } from '@/components/essays/EssayParts';
import { LanguageSwitcher } from '@/components/i18n/LanguageProvider';
import { getFeaturedWorks } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Collaborate - Brian',
  description: 'Start a photography, media or youth and international project with Nguyễn Nhật Minh (Brian). Three quick steps.',
};

export default async function CollaboratePage() {
  const featured = await getFeaturedWorks().catch(() => []);
  const works: MiniWork[] = featured
    .filter((f) => f.cover?.src)
    .slice(0, 6)
    .map((f) => ({ href: f.href, title: f.title, src: f.cover.src, blur: f.cover.blur }));

  return (
    <div className="relative flex min-h-[100svh] flex-col overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[18%] mx-auto h-[50vh] max-w-4xl rounded-full bg-[radial-gradient(closest-side,rgb(41_98_255/0.18),transparent)] blur-2xl" />

      <div className="frame relative z-10 flex h-[calc(3.5rem+env(safe-area-inset-top))] items-end justify-between pb-1">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-ice-300 transition-colors hover:text-ice-100">
          <span aria-hidden>←</span>
          <span className="brand-mark text-2xl leading-none text-ice-100">Brian<span className="text-[#38BDF8]">.</span></span>
        </Link>
        <LanguageSwitcher />
      </div>

      <section aria-labelledby="collab-h" className="frame relative z-10 flex flex-1 flex-col items-center justify-center gap-8 py-8 md:gap-10">
        <header className="text-center">
          <p className="font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[11px] uppercase tracking-[0.18em] text-[#7dd3fc]">
            <Lx v={{ vi: 'Sẵn sàng hợp tác - 2026', en: 'Open for collaboration - 2026', ko: '협업 가능 - 2026' }} />
          </p>
          <h1 id="collab-h" className="display mt-5 text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.98] [text-wrap:balance]">
            <span className="block text-ice-100"><Lx v={{ vi: 'Kết nối ý tưởng.', en: 'High-Intent Collabs.', ko: '가치 있는 협업.' }} /></span>
            <em className="block font-[family-name:var(--font-serif-italic)] text-steel-300"><Lx v={{ vi: 'Ít rào cản hơn.', en: 'Less Friction.', ko: '더 간결한 연결.' }} /></em>
          </h1>
        </header>
        <CollaborateFlow />
      </section>

      <div className="relative z-0 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4">
        <FloatingShowcase works={works} />
      </div>
    </div>
  );
}
