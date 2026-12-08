/**
 * next/image loader that skips Vercel's paid Image Optimization (its monthly quota
 * returned 402 for any variant not already cached).
 * - Sanity assets: Sanity's own CDN resizes and picks AVIF/WebP (w, q, auto=format), free.
 * - Local files in /public are already compressed WebP/JPEG, so they are served as-is;
 *   the w hint only keeps one URL per requested width.
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.startsWith('https://cdn.sanity.io/')) {
    const u = new URL(src);
    u.searchParams.set('w', String(width));
    u.searchParams.set('q', String(quality ?? 75));
    u.searchParams.set('auto', 'format');
    if (!u.searchParams.has('fit')) u.searchParams.set('fit', 'max');
    return u.toString();
  }
  return `${src}${src.includes('?') ? '&' : '?'}w=${width}`;
}
