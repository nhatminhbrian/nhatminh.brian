import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Photo } from '@/components/Photo';
import { MasonryGallery } from '@/components/gallery/MasonryGallery';
import { T, Tr, TrParas } from '@/components/i18n/LanguageProvider';
import { getFolderBySlug, getFolderSlugs, partnerGroups } from '@/lib/content';
import { DEFAULT_GEAR } from '@/data/folders';
import { AlbumRoom } from '@/components/gallery/AlbumRoom';

export async function generateStaticParams() {
  const slugs = await getFolderSlugs();
  // Cache Components needs at least one param; a placeholder 404s if Studio is unreachable at build time.
  return (slugs.length ? slugs : ['_']).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<'/gallery/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const r = await getFolderBySlug(slug);
  if (!r) return {};
  const f = r.folder;
  return {
    title: `${f.title} - Gallery`,
    description: f.summary ?? `${f.organization} · ${f.year}`,
    openGraph: { images: [{ url: f.coverImage.src, width: f.coverImage.width, height: f.coverImage.height }] },
  };
}

const formatDate = (d: string) => d.split('-').reverse().join('/');

export default async function FolderPage({ params }: PageProps<'/gallery/[slug]'>) {
  const { slug } = await params;
  const r = await getFolderBySlug(slug);
  if (!r) notFound();
  const { folder: f, next } = r;
  const tx = { title: f.title, organization: f.organization, location: f.location, summary: f.summary, story: f.story, curatorContext: f.curatorContext, curatorIntent: f.curatorIntent, curatorRole: f.curatorRole, i18n: f.i18n };
  const curator = (['curatorContext', 'curatorIntent', 'curatorRole'] as const).filter((k) => f[k]);
  const curatorLabel = { curatorContext: 'gallery.context', curatorIntent: 'gallery.intent', curatorRole: 'gallery.lensRole' } as const;
  const group = partnerGroups.find((g) => g.id === f.partnerGroup);

  return (
    <AlbumRoom slug={f.id} cover={f.coverImage.src} accent={f.accentColor}>
    <article>
      <header className="frame grid gap-6 pb-12 pt-10 md:grid-cols-12 md:pt-16">
        <nav aria-label="Breadcrumb" className="eyebrow flex flex-wrap items-center gap-x-2 md:col-span-12">
          <Link href="/gallery" className="lg mr-3 inline-flex min-h-9 items-center rounded-full px-4 normal-case tracking-normal text-ice-100 hover:text-white"><T k="gallery.backAll" /></Link>
          <Link href="/gallery" className="hover:text-ice-100">(01) Gallery</Link>
          <span aria-hidden>/</span>
          <span>{f.year}</span>
          <span aria-hidden>/</span>
          <span><T k={`group.${f.partnerGroup}`} fallback={group?.label} /></span>
        </nav>
        <div className="md:col-span-9">
          <span className="inline-flex items-center gap-2 rounded-full bg-ice-100 px-3 py-1 ui-label text-[0.6875rem] text-night-950">
            {f.indexNumber} · {f.year}
          </span>
          <h1 className="display mt-4 text-[clamp(3rem,9vw,8rem)]"><Tr item={tx} k="title" /></h1>
          <p className="mt-3 font-display font-medium text-xl text-steel-300"><Tr item={tx} k="organization" /></p>
        </div>
        <dl className="lg grid grid-cols-2 gap-4 self-end rounded-2xl p-5 ui-label text-[0.6875rem] md:col-span-3">
          <div><dt className="text-steel-400"><T k="gallery.date" /></dt><dd className="mt-1 text-ice-100">{formatDate(f.date)}</dd></div>
          <div><dt className="text-steel-400"><T k="gallery.colFrames" /></dt><dd className="mt-1 text-ice-100">{String(f.images.length).padStart(2, '0')}</dd></div>
          {f.location && <div className="col-span-2"><dt className="text-steel-400"><T k="gallery.place" /></dt><dd className="mt-1 normal-case tracking-normal text-ice-100"><Tr item={tx} k="location" /></dd></div>}
          <div className="col-span-2"><dt className="text-steel-400"><T k="gallery.kit" /></dt><dd className="mt-1 text-ice-100">{f.gear ?? DEFAULT_GEAR}</dd></div>
        </dl>
        {curator.length > 0 && (
          <aside className="lg rounded-2xl p-6 md:col-span-12 md:p-8" aria-label="Curator's note">
            <p className="eyebrow"><T k="gallery.curator" /></p>
            <ol className="mt-5 grid gap-6 md:grid-cols-3 md:gap-10">
              {curator.map((k, i) => (
                <li key={k} className="grid content-start gap-2">
                  <span className="ui-label text-[0.625rem] text-steel-400">
                    {String(i + 1).padStart(2, '0')} - <T k={curatorLabel[k]} />
                  </span>
                  <p className="font-display text-lg leading-snug text-ice-100"><Tr item={tx} k={k} /></p>
                </li>
              ))}
            </ol>
          </aside>
        )}
        {(f.summary || f.story?.length) && (
          <div className="lg space-y-4 rounded-2xl p-6 md:col-span-8 md:p-8">
            {f.summary && <p className="prose-ice text-lg"><Tr item={tx} k="summary" /></p>}
            {f.story?.length ? <TrParas item={tx} k="story" className="prose-ice" /> : null}
          </div>
        )}
      </header>

      <div className="frame">
        <div className="print relative aspect-[16/9] md:aspect-[21/9]">
          <Photo media={f.coverImage} fill priority sizes="100vw" />
        </div>
        <p className="lg mt-3 inline-flex rounded-full px-4 py-2 font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[11px] uppercase tracking-[0.08em] text-ice-100/85">
          {(f.gear ?? DEFAULT_GEAR).replace(/•/g, '·')}{f.location ? ` · ${f.location}` : ''}
        </p>
      </div>

      <section className="frame mt-12 md:mt-20" aria-label={`${f.title} photographs`}>
        <div className="album-grid rounded-3xl md:p-5">
        <MasonryGallery photos={f.images} label={f.title} gear={f.gear ?? DEFAULT_GEAR} />
        </div>
      </section>

      <nav aria-label="Next folder" className="frame mt-24 grid gap-6 md:grid-cols-12">
        <Link href="/gallery" className="eyebrow self-end hover:text-ice-100 md:col-span-3"><T k="gallery.backAll" /></Link>
        {next && next.id !== f.id && (
          <Link href={`/gallery/${next.id}`} className="lg group flex items-center gap-5 rounded-3xl p-4 md:col-span-9">
            <span className="print relative h-24 w-32 shrink-0">
              <Photo media={next.coverImage} fill sizes="128px" />
            </span>
            <span className="min-w-0">
              <span className="eyebrow"><T k="gallery.nextFolder" /> · {next.year}</span>
              <span className="mt-1 block truncate font-display font-medium text-3xl text-ice-100 group-hover: md:text-5xl">{next.title} →</span>
            </span>
          </Link>
        )}
      </nav>
    </article>
    </AlbumRoom>
  );
}
