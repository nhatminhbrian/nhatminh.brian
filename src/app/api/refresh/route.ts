import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Called by the Studio "Tạm thời ẩn" button right after it publishes, so the
 * public pages drop (or restore) the item at once instead of after the cache window.
 * It only expires cached Sanity reads for a known type; it changes no content.
 */
const TAGS: Record<string, string[]> = {
  photoFolder: ['folders', 'homePage'],
  achievement: ['achievements'],
  caseStudy: ['caseStudy'],
  essay: ['essay'],
};

export async function POST(req: NextRequest) {
  let type = '';
  try {
    type = String((await req.json())?._type ?? '');
  } catch {}
  const tags = TAGS[type];
  if (!tags) return NextResponse.json({ ok: false }, { status: 400 });
  for (const t of tags) revalidateTag(t, { expire: 0 });
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true, revalidated: tags });
}
