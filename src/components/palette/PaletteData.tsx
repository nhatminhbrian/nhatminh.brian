import { editions } from '@/data/portfolios';
import { getFolders } from '@/lib/content';
import { getCaseStudies, getCmsAchievements, getContact } from '@/sanity/fetch';
import { CommandPalette, type PaletteEntry } from './CommandPalette';

/** Server side of the Cmd+K palette: a small, flat index of every destination. */
export async function PaletteData() {
  const [folders, achievements, cases, contact] = await Promise.all([getFolders(), getCmsAchievements(), getCaseStudies(), getContact()]);
  const top = [...achievements].sort((a, b) => Number(!!b.highlight) - Number(!!a.highlight)).slice(0, 24);
  const entries: PaletteEntry[] = [
    ...editions.map((e) => ({ group: 'portfolios' as const, label: { vi: e.title }, hint: e.kicker, href: `/portfolios/${e.slug}` })),
    ...cases.map((c) => ({ group: 'portfolios' as const, label: c.title, hint: c.year, href: `/portfolios/${c.slug}` })),
    ...top.map((a) => ({
      group: 'achievements' as const,
      label: { vi: a.title, en: a.i18n?.en?.title as string | undefined, ko: a.i18n?.ko?.title as string | undefined },
      hint: a.period,
      href: `/achievements?item=${encodeURIComponent(a.id)}`,
    })),
    ...folders.slice(0, 40).map((f) => ({ group: 'gallery' as const, label: { vi: f.title }, hint: String(f.year), href: `/gallery/${f.id}` })),
  ];
  return <CommandPalette entries={entries} email={contact.email} />;
}
