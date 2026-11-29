import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Sanity webhook target. In Sanity Manage > API > Webhooks, point a webhook at
 * https://<site>/api/revalidate?secret=<SANITY_REVALIDATE_SECRET> (POST, projection
 * `{_type, "slug": slug.current}`). Publishing in /studio then refreshes the live pages.
 */
const TAGS: Record<string, string[]> = {
  homePage: ['homePage'],
  photoFolder: ['folders'],
  achievement: ['achievements'],
  caseStudy: ['caseStudy'],
  applicationPreset: ['applicationPreset'],
  essay: ['essay'],
  cvSettings: ['sanity'],
};

export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  const given = req.nextUrl.searchParams.get('secret') ?? req.headers.get('x-revalidate-secret');
  if (!secret || given !== secret) return NextResponse.json({ ok: false }, { status: 401 });

  let body: { _type?: string; slug?: string } = {};
  try {
    body = await req.json();
  } catch {}
  const tags = body._type ? TAGS[body._type] ?? ['sanity'] : ['sanity'];
  for (const t of tags) revalidateTag(t, 'max');
  if (body._type === 'caseStudy' && body.slug) revalidateTag(`caseStudy:${body.slug}`, 'max');
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true, revalidated: tags, now: Date.now() });
}
