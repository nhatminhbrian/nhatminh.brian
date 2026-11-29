import { getFeaturedWorks, resolve } from '@/lib/content';
import type { ResolvedMedia } from '@/data/types';
import { IntroSplash } from './IntroSplash';

const FALLBACK = [
  'sseayp-004-008', 'nqtk-005-009', 'portrait-camera-2', 'project-006-019', 'sseayp-005-012', 'nqtk-007-015',
  'portrait-foie', 'project-007-030', 'sseayp-003-004', 'nqtk-009-023', 'project-006-021', 'sseayp-005-014',
];

/** Intro frames: Studio featured covers first, then local archive fallbacks (12 unique). */
export async function Intro() {
  const featured = await getFeaturedWorks().catch(() => []);
  const local = FALLBACK.flatMap((id) => { try { return [resolve({ id, alt: '' })]; } catch { return []; } });
  const photos = [...featured.map((f) => f.cover), ...local]
    .filter((m, i, a): m is ResolvedMedia => !!m?.src && a.findIndex((x) => x?.src === m.src) === i)
    .slice(0, 12);
  return <IntroSplash photos={photos} />;
}
