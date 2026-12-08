import { WEB_PROJECTS } from '@/data/webProjects';
import { editions } from '@/data/portfolios';
import { getFolders } from '@/lib/content';
import { getCaseStudies, getCmsAchievements, getContact } from '@/sanity/fetch';
import { CommandPalette, type PaletteEntry } from './CommandPalette';

/** Server side of the Cmd+K palette: a small, flat index of every destination. */
export async function PaletteData() {
  const [folders, achievements, cases, contact] = await Promise.all([getFolders(), getCmsAchievements(), getCaseStudies(), getContact()]);
  const top = [...achievements].sort((a, b) => Number(!!b.highlight) - Number(!!a.highlight)).slice(0, 24);
  const entries: PaletteEntry[] = [
    { group: 'links' as const, label: { vi: `Facebook - ${contact.facebookLabel}` }, hint: 'facebook', href: contact.facebook, external: true },
    { group: 'links' as const, label: { vi: `LinkedIn - ${contact.linkedinLabel}` }, hint: 'linkedin', href: contact.linkedinUrl, external: true },
    { group: 'links' as const, label: { vi: 'Instagram - @_wandergraph_' }, hint: 'instagram', href: contact.instagram, external: true },
    ...editions.map((e) => ({ group: 'portfolios' as const, label: { vi: e.title }, hint: e.kicker, href: `/portfolios/${e.slug}` })),
    ...cases.map((c) => ({ group: 'portfolios' as const, label: c.title, hint: c.year, href: `/portfolios/${c.slug}` })),
    ...WEB_PROJECTS.map((w) => ({ group: 'portfolios' as const, label: { vi: w.title }, hint: w.year, href: w.url, external: true })),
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
