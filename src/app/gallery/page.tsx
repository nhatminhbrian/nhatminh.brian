import type { Metadata } from 'next';
import { GalleryArchive, type ArchiveFolder } from '@/components/gallery/GalleryArchive';
import { T } from '@/components/i18n/LanguageProvider';
import { getFolders, partnerGroups, resolve } from '@/lib/content';
import { editions } from '@/data/portfolios';
import { VhsShelf, type ShelfFolder } from '@/components/gallery/VhsShelf';

export const metadata: Metadata = {
  title: 'Gallery',
  description: 'Event photography by Brian (Nguyễn Nhật Minh), indexed by year and partner group.',
};

export default async function GalleryPage() {
  const folders = await getFolders();
  // only what the client needs (no full image lists)
  const items: ArchiveFolder[] = folders.map((f) => ({
    id: f.id,
    indexNumber: f.indexNumber,
    title: f.title,
    i18n: f.i18n,
    year: f.year,
    semester: f.semester,
    organization: f.organization,
    partnerGroup: f.partnerGroup,
    date: f.date,
    location: f.location,
    count: f.images.length,
    cover: f.coverImage,
  }));

  // shelf: newest first, only what the 3D tapes and detail sheet need
  const tx = (vi: string | undefined, i: { en?: Record<string, unknown>; ko?: Record<string, unknown> } | undefined, k: string) =>
    vi ? { vi, en: (i?.en?.[k] as string) || undefined, ko: (i?.ko?.[k] as string) || undefined } : undefined;
  const shelf: ShelfFolder[] = [...folders]
    .sort((a, b) => (b.date || String(b.year)).localeCompare(a.date || String(a.year)))
    .slice(0, 30)
    .map((f) => ({
      id: f.id,
      title: tx(f.title, f.i18n, 'title')!,
      partner: tx(f.organization || partnerGroups.find((g) => g.id === f.partnerGroup)?.label || '', f.i18n, 'organization') ?? { vi: '' },
      year: f.year,
      date: f.date,
      count: f.images.length,
      cover: f.coverImage,
      featured: f.featured,
      gear: f.gear,
      curator: { context: tx(f.curatorContext, f.i18n, 'curatorContext'), intent: tx(f.curatorIntent, f.i18n, 'curatorIntent'), role: tx(f.curatorRole, f.i18n, 'curatorRole') },
    }));

  // fewer than 6 folders: pad the shelf with the three portfolio editions
  if (shelf.length < 6) {
    for (const e of editions) {
      shelf.push({
        id: `edition-${e.slug}`,
        href: `/portfolios/${e.slug}`,
        title: { vi: e.title },
        partner: { vi: e.kicker },
        year: e.slug === 'project' ? 2025 : 2026,
        date: '',
        count: e.pdf.pages,
        cover: resolve(e.cover),
      });
    }
  }

  return (
    <div className="frame">
      <header className="grid gap-6 pb-10 pt-28 md:grid-cols-12 md:items-end md:pt-32">
        <p className="eyebrow md:col-span-12"><T k="gallery.kicker" /></p>
        <h1 className="display text-4xl font-medium tracking-[-0.015em] md:col-span-8 md:text-6xl"><T k="gallery.title" /></h1>
        <p className="prose-ice self-end md:col-span-4"><T k="gallery.lede" /></p>
      </header>
      <VhsShelf folders={shelf} />
      <GalleryArchive folders={items} groups={partnerGroups.map(({ id, label }) => ({ id, label }))} />
    </div>
  );
}
