/**
 * next/image loader that skips Vercel's paid Image Optimization (its monthly quota
 * returned 402 for any variant not already cached).
 * - Sanity assets: Sanity's own CDN resizes and picks AVIF/WebP (w, q, auto=format), free.
 * - Local files in /public/media and /public/images: scripts/media-variants.mjs writes WebP copies
 *   at 640, 1080 and 1600 px into /public/_w at build time; the loader picks the smallest copy that
 *   covers the requested width, and the original only above 1600 px.
 */
const BUCKETS = [640, 1080, 1600];
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.startsWith('https://cdn.sanity.io/')) {
    const u = new URL(src);
    u.searchParams.set('w', String(width));
    u.searchParams.set('q', String(quality ?? 75));
    u.searchParams.set('auto', 'format');
    if (!u.searchParams.has('fit')) u.searchParams.set('fit', 'max');
    return u.toString();
  }
  if ((src.startsWith('/media/') || src.startsWith('/images/')) && !src.includes('?')) {
    const b = BUCKETS.find((x) => x >= width);
    if (b) return `/_w/${b}${src.replace(/\.(jpe?g|png|webp)$/i, '.webp')}`;
  }
  return `${src}${src.includes('?') ? '&' : '?'}w=${width}`;
}
