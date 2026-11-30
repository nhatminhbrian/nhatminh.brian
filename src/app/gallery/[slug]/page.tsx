import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BackToShelf, NeutralToggle, NextTape, ToneSwatch } from '@/components/gallery/AlbumChrome';
import { ColorDNA, Exhibition } from '@/components/gallery/Exhibition';
import { MODE_LABEL, resolveMode } from '@/lib/exhibition';
import { L } from '@/components/i18n/LanguageProvider';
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

  const frames = String(f.images.length).padStart(2, '0');
  const gear = (f.gear ?? DEFAULT_GEAR).replace(/•/g, '·');
  // Notes: Studio curator fields first, then the story. Every sentence is printed once: a summary that is only
  // the cut-off opening of the story is dropped, and a quote already inside the story is not repeated over the plates.
  const hasNote = curator.length > 0;
  const norm = (t: string) => t.toLowerCase().replace(/[.…\s"“”]+$/u, '').replace(/^["“”\s]+/u, '').replace(/\s+/g, ' ').trim();
  const storyText = norm((f.story ?? []).join(' '));
  const inStory = (t?: string) => !!t && !!storyText && storyText.includes(norm(t).slice(0, 48));
  const summary = f.summary && !inStory(f.summary) ? f.summary : undefined;
  const quote = f.quote && !inStory(f.quote) && norm(f.quote) !== norm(f.summary ?? '') ? f.quote : undefined;
  const noteLen = (summary ?? '').length + storyText.length;
  // a one-liner (e.g. "without expectation.") becomes a subtitle instead of a big empty glass box
  const compact = !hasNote && noteLen > 0 && noteLen < 140;
  const noteBody = (
    <>
      {summary && <p className="font-display text-[1.3rem] leading-relaxed text-ice-100"><Tr item={tx} k="summary" /></p>}
      {f.story?.length ? <TrParas item={tx} k="story" className="prose-ice" /> : null}
    </>
  );
  const mode = resolveMode(f);
  const dramatic = mode === 'editorial-lookbook' || mode === 'cinema-widescreen';
  const optical = mode === 'light-table' || mode === 'museum-monograph';

  return (
    <AlbumRoom slug={f.id} cover={f.coverImage.src} accent={f.accentColor} secondary={f.secondaryColor} motion={f.motionPreset}>
    <article className="pb-24">
      {/* top bar: back, catalog stamp, tone swatch */}
      <div className="frame flex flex-wrap items-center justify-between gap-3 pt-6 md:pt-8">
        <BackToShelf slug={f.id} />
        <p className="order-3 w-full font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[11px] uppercase tracking-[0.14em] text-ice-100/70 md:order-none md:w-auto">
          {optical ? '[ + ] ' : ''}Cassette archive // Vol. {f.indexNumber} · {f.year} · {frames} frames · <L t={MODE_LABEL[mode]} />
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <ColorDNA />
          <ToneSwatch />
          <NeutralToggle />
        </div>
      </div>

      {/* two-column liquid-glass dossier */}
      <header className="frame mt-8 grid gap-4 md:mt-12 md:grid-cols-12 md:gap-6">
        <div className={`lg grid content-between gap-8 rounded-[28px] p-6 md:p-9 ${compact || (!hasNote && !noteLen) ? 'md:col-span-12' : 'md:col-span-5'}`}>
          <div>
            <p className="font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[11px] uppercase tracking-[0.14em] text-ice-100/60">
              <T k={`group.${f.partnerGroup}`} fallback={group?.label} />
            </p>
            <h1 className={dramatic ? 'mt-4 font-[family-name:var(--font-serif-italic)] text-[clamp(3rem,7.5vw,6.5rem)] italic leading-[0.92] text-ice-100 [text-wrap:balance]' : 'display mt-4 text-[clamp(2.6rem,6vw,5.25rem)] leading-[0.98] [text-wrap:balance]'}><Tr item={tx} k="title" /></h1>
            <p className="mt-4 font-[family-name:var(--font-serif-italic)] text-xl italic text-steel-300"><Tr item={tx} k="organization" /></p>
            {compact && <div className="mt-6 max-w-2xl border-t border-white/10 pt-5 font-display text-[1.25rem] leading-relaxed text-ice-100 [&_p]:m-0">{noteBody}</div>}
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-4 border-t border-white/10 pt-5 font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[11px] uppercase tracking-[0.08em]">
            <div><dt className="text-ice-100/50"><T k="gallery.date" /></dt><dd className="mt-1 text-ice-100">{formatDate(f.date)}</dd></div>
            <div><dt className="text-ice-100/50"><T k="gallery.colFrames" /></dt><dd className="mt-1 tabular-nums text-ice-100">{frames}</dd></div>
            {f.location && <div className="col-span-2"><dt className="text-ice-100/50"><T k="gallery.place" /></dt><dd className="mt-1 normal-case tracking-normal text-ice-100"><Tr item={tx} k="location" /></dd></div>}
            <div className="col-span-2"><dt className="text-ice-100/50"><T k="gallery.kit" /></dt><dd className="mt-1 text-ice-100">{gear}</dd></div>
            {f.instagramUrl && <div className="col-span-2"><dt className="text-ice-100/50">Instagram</dt><dd className="mt-1"><a href={f.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-ice-100 underline-offset-4 hover:underline md:min-h-0">@_wandergraph_ ↗</a></dd></div>}
          </dl>
        </div>

        {!compact && (hasNote || noteLen > 0) && (
        <aside className="lg rounded-[28px] p-6 md:col-span-7 md:p-9" aria-labelledby="notes-k">
          <p id="notes-k" className="font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[11px] uppercase tracking-[0.14em] text-ice-100/60">
            <T k="gallery.curator" />
          </p>
          {hasNote ? (
            <ol className="mt-6 grid gap-6">
              {curator.map((k, i) => (
                <li key={k} className="grid gap-2 md:grid-cols-[9rem_minmax(0,1fr)] md:gap-6">
                  <span className="font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[11px] uppercase tracking-[0.1em] text-ice-100/55">
                    {String(i + 1).padStart(2, '0')} · <T k={curatorLabel[k]} />
                  </span>
                  <p className="font-display text-[1.2rem] leading-relaxed text-ice-100"><Tr item={tx} k={k} /></p>
                </li>
              ))}
            </ol>
          ) : (
            <div className="mt-6 space-y-4">{noteBody}</div>
          )}
          {hasNote && noteLen > 0 ? <div className="mt-8 space-y-4 border-t border-white/10 pt-6">{noteBody}</div> : null}
        </aside>
        )}
      </header>

      {/* plate sequence */}
      <section className="frame mt-10 md:mt-16" aria-label={`${f.title} photographs`}>
        <Exhibition photos={f.images} label={f.title} gear={f.gear ?? DEFAULT_GEAR} mode={mode} quote={quote} location={f.location} dossier={summary ? <Tr item={tx} k="summary" /> : undefined} />
      </section>

      <nav aria-label="Next tape" className="frame mt-20 grid items-end gap-6 md:grid-cols-12">
        <div className="md:col-span-3"><BackToShelf slug={f.id} /></div>
        {next && next.id !== f.id && (
          <div className="md:col-span-9"><NextTape href={`/gallery/${next.id}`} title={next.title} year={next.year} cover={next.coverImage} /></div>
        )}
      </nav>
    </article>
    </AlbumRoom>
  );
}
