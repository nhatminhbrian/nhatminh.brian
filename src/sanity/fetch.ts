import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { createClient } from 'next-sanity';
import { createImageUrlBuilder } from '@sanity/image-url';
import type { Achievement, ExhibitionMode, FolderView, PartnerGroup, ResolvedMedia } from '@/data/types';
import { apiVersion, dataset, projectId } from './env';
import { cleanDashes, type I18nFields } from '@/i18n/pick';
import type { MotionPreset } from '@/lib/ambientTheme';
import { STUDY_DEFAULT, deepApplyStudyYear, yearLevel, type StudyCfg } from '@/lib/studyYear';
import { CV_DEFAULT, type CvData } from '@/data/cv';

const sanity = createClient({ projectId, dataset, apiVersion, useCdn: true, perspective: 'published' });
/** Every Sanity read is normalised so published em-dashes render as hyphens. */
/* Year-of-study settings (Studio > CV & Năm học), cached per server instance for 10 minutes. */
let studyCache: { at: number; cfg: StudyCfg } | null = null;
async function studyCfg(): Promise<StudyCfg> {
  if (studyCache && Date.now() - studyCache.at < 600_000) return studyCache.cfg;
  let cfg = STUDY_DEFAULT;
  try {
    const r = await sanity.fetch<{ a?: boolean; s?: number; m?: number; t?: number; l?: number } | null>(
      `*[_id == "cvSettings"][0]{ "a": autoYearLevel, "s": studyStartYear, "m": rolloverMonth, "t": totalYears, "l": manualYearLevel }`,
    );
    if (r) cfg = { auto: r.a !== false, startYear: r.s || STUDY_DEFAULT.startYear, rolloverMonth: r.m || 9, totalYears: r.t || 4, manualLevel: r.l };
  } catch {}
  studyCache = { at: Date.now(), cfg };
  return cfg;
}
export async function getStudyLevel() {
  return yearLevel(await studyCfg());
}

/** Every Sanity read is normalised: em-dashes become hyphens, "năm hai / second-year / 2학년" follow the current year of study. */
const client = {
  fetch: async <T>(query: string, params: Record<string, unknown> = {}): Promise<T> => {
    const [data, cfg] = await Promise.all([sanity.fetch<T>(query, params), studyCfg()]);
    return deepApplyStudyYear(cleanDashes(data), yearLevel(cfg));
  },
};
const builder = createImageUrlBuilder({ projectId, dataset });

type SanityImage = {
  camera?: string;
  lens?: string;
  settings?: string;
  location?: string;
  asset?: { _ref?: string; _id?: string; metadata?: { lqip?: string; dimensions?: { width: number; height: number } } };
  alt?: string;
  caption?: string;
  hotspot?: unknown;
  crop?: unknown;
};

const IMAGE = `{ ..., alt, caption, asset->{ _id, metadata { lqip, dimensions { width, height } } } }`;

const FOLDERS = `*[_type == "photoFolder" && defined(slug.current) && !coalesce(anTamThoi, false)] | order(date desc) {
  _id, title, "slug": slug.current, indexNumber, date, monthOnly, year, semester, partnerGroup, organization,
  location, gear, role, summary, story, quote, featured, translations, curatorContext, curatorIntent, curatorRole, showExif, accentColor, secondaryColor, motionPreset, exhibitionMode, instagramUrl,
  coverImage ${IMAGE},
  images[!coalesce(anTamThoi, false)] ${IMAGE}
}`;

const ACHIEVEMENTS = `*[_type == "achievement" && !coalesce(anTamThoi, false)] | order(coalesce(order, 99999) asc, date desc) {
  _id, title, subtitle, organisation, role, period, date, year, semester, category, summary, details, link, translations, highlight, featuredMilestone, featuredOrder, ownership, metric,
  "images": images[!coalesce(anTamThoi, false)]${IMAGE},
  cover ${IMAGE}
}`;

function toMedia(img: SanityImage | undefined, fallbackAlt: string, key: string): ResolvedMedia | undefined {
  const dims = img?.asset?.metadata?.dimensions;
  if (!img?.asset || !dims) return undefined;
  // honour a Studio crop (e.g. the white mat Instagram posts are padded with): rendered ratio = cropped ratio
  const c = (img as { crop?: { top?: number; bottom?: number; left?: number; right?: number } }).crop;
  const cw = dims.width * (1 - (c?.left ?? 0) - (c?.right ?? 0));
  const ch = dims.height * (1 - (c?.top ?? 0) - (c?.bottom ?? 0));
  const width = Math.round(Math.min(cw, 2400));
  const height = Math.round((ch / cw) * width);
  return {
    id: key,
    alt: img.alt || fallbackAlt,
    caption: img.caption,
    loc: (img as { translations?: ResolvedMedia['loc'] }).translations ?? undefined,
    exif: [img.camera, img.lens, img.settings, img.location].filter(Boolean).join(' · ') || undefined,
    src: builder.image(img).width(width).fit('max').auto('format').quality(82).url(),
    width,
    height,
    blur: c ? '' : img.asset.metadata?.lqip ?? '',
  };
}

type Tx = Record<string, string | string[] | undefined>;
function toI18n(t: unknown, map: (o: Tx) => Tx = (o) => o): I18nFields | undefined {
  const tt = t as { en?: Tx; ko?: Tx } | null | undefined;
  if (!tt) return undefined;
  return { en: tt.en ? map(tt.en) : undefined, ko: tt.ko ? map(tt.ko) : undefined };
}

/** Slugs of albums switched to "Tạm thời ẩn", so a same-id copy in public/gallery stays hidden too. */
export async function getHiddenFolderSlugs(): Promise<string[]> {
  'use cache';
  cacheLife('minutes');
  cacheTag('sanity', 'folders');
  try {
    return await client.fetch<string[]>(`*[_type == "photoFolder" && coalesce(anTamThoi, false)].slug.current`);
  } catch {
    return [];
  }
}

/** All published photo folders, newest first. Cached ~1 minute; [] if Sanity is unreachable. */
export async function getCmsFolders(): Promise<FolderView[]> {
  'use cache';
  cacheLife('minutes');
  cacheTag('sanity', 'folders');
  try {
    const raw = await client.fetch<Array<Record<string, unknown>>>(FOLDERS);
    return raw.flatMap((a) => {
      const title = String(a.title ?? '');
      const fallbackExif = a.showExif
        ? [String(a.gear || 'CANON EOS 6D · EF 24-105MM F/4'), a.location ? String(a.location).toUpperCase() : ''].filter(Boolean).join(' · ')
        : undefined;
      const images = ((a.images as SanityImage[] | null) ?? [])
        .map((p, i) => toMedia(p, `${title} - frame ${String(i + 1).padStart(2, '0')}`, `${a._id}-${i}`))
        .filter((m): m is ResolvedMedia => Boolean(m))
        .map((m) => (m.exif || !fallbackExif ? m : { ...m, exif: fallbackExif }));
      const coverImage = toMedia(a.coverImage as SanityImage, title, `${a._id}-cover`) ?? images[0];
      if (!coverImage) return [];
      const fullDate = String(a.date ?? '');
      const date = a.monthOnly ? fullDate.slice(0, 7) : fullDate;
      const year = Number(a.year) || (fullDate ? new Date(fullDate).getFullYear() : new Date().getFullYear());
      const group = String(a.partnerGroup ?? 'hvng') as PartnerGroup;
      return [{
        id: String(a.slug),
        indexNumber: String(a.indexNumber ?? ''),
        title,
        year,
        semester: (a.semester as FolderView['semester']) || undefined,
        partnerGroup: group,
        organization: String(a.organization ?? ''),
        date,
        location: (a.location as string) || undefined,
        gear: (a.gear as string) || undefined,
        role: (a.role as string) || undefined,
        summary: (a.summary as string) || undefined,
        story: String(a.story ?? '').split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean),
        quote: (a.quote as string) || undefined,
        featured: Boolean(a.featured),
        curatorContext: (a.curatorContext as string) || undefined,
        curatorIntent: (a.curatorIntent as string) || undefined,
        curatorRole: (a.curatorRole as string) || undefined,
        accentColor: (a.accentColor as string) || undefined,
        exhibitionMode: (a.exhibitionMode as ExhibitionMode) || undefined,
        secondaryColor: (a.secondaryColor as string) || undefined,
        instagramUrl: (a.instagramUrl as string) || undefined,
        motionPreset: (a.motionPreset as MotionPreset) || undefined,
        i18n: toI18n(a.translations, (o) => ({ ...o, story: o.story ? String(o.story).split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean) : undefined })),
        coverImage,
        images,
        source: 'sanity' as const,
      }];
    });
  } catch {
    return [];
  }
}

export type CmsAchievement = Omit<Achievement, 'cover'> & { cover?: ResolvedMedia; photos: ResolvedMedia[] };

export async function getCmsAchievements(): Promise<CmsAchievement[]> {
  'use cache';
  cacheLife('minutes');
  cacheTag('sanity', 'achievements');
  try {
    const raw = await client.fetch<Array<Record<string, unknown>>>(ACHIEVEMENTS);
    return raw.map((a) => ({
      id: `cms-${a._id}`,
      title: String(a.title ?? ''),
      subtitle: (a.subtitle as string) || undefined,
      organisation: String(a.organisation ?? ''),
      role: (a.role as string) || undefined,
      period: String(a.period ?? ''),
      year: a.year as Achievement['year'],
      semester: a.semester as Achievement['semester'],
      category: a.category as Achievement['category'],
      summary: String(a.summary ?? ''),
      details: (a.details as string[] | null) ?? [],
      highlight: Boolean(a.highlight),
      featuredMilestone: Boolean(a.featuredMilestone),
      featuredOrder: typeof a.featuredOrder === 'number' ? a.featuredOrder : undefined,
      ownership: (a.ownership as string) || undefined,
      metric: (a.metric as string) || undefined,
      calYear: a.date ? String(a.date).slice(0, 4) : undefined,
      cover: toMedia(a.cover as SanityImage, String(a.title ?? ''), `${a._id}-cover`),
      // new gallery first, legacy single image last - old entries keep their photo
      photos: [
        ...((a.images as SanityImage[] | null) ?? []).map((img, i) => toMedia(img, String(a.title ?? ''), `${a._id}-img-${i}`)),
        toMedia(a.cover as SanityImage, String(a.title ?? ''), `${a._id}-cover`),
      ].filter((m): m is ResolvedMedia => !!m),
      i18n: toI18n(a.translations),
      link: (a.link as { href?: string; label?: string } | null)?.href
        ? { href: (a.link as { href: string }).href, label: (a.link as { label?: string }).label || 'Xem thêm' }
        : undefined,
    }));
  } catch {
    return [];
  }
}

/* ── Trang chủ (singleton) - every field falls back to the code defaults ── */
import * as homeDefaults from '@/data/home.i18n';
/* eslint-disable @typescript-eslint/no-explicit-any */
type HomeContent = Pick<typeof homeDefaults, 'city' | 'aboutI18n' | 'visionI18n' | 'interestsI18n' | 'lensesI18n' | 'philosophyI18n' | 'milestonesI18n' | 'positioningI18n' | 'statusI18n'>;

export async function getHome(): Promise<HomeContent> {
  'use cache';
  cacheLife('minutes');
  cacheTag('sanity', 'homePage');
  const d = homeDefaults;
  type Raw = Partial<{ positioning: any; status: any; city: any; about: any[]; vision: any; interests: any[]; lenses: any[]; philosophy: any[]; milestones: any[] }>;
  let h: Raw | null = null;
  try {
    h = await client.fetch<Raw | null>(`*[_id == "homePage"][0]{ positioning, status, city, about, vision, interests, lenses, philosophy, milestones }`);
  } catch {
    h = null;
  }
  const loc = (v: any, fb: homeDefaults.Loc): homeDefaults.Loc => (v?.vi ? { vi: v.vi, en: v.en || v.vi, ko: v.ko || v.en || v.vi } : fb);
  const list = <T,>(v: any[] | undefined, fb: T[], map: (x: any) => T): T[] => (v?.length ? v.map(map) : fb);
  return {
    positioningI18n: loc(h?.positioning, d.positioningI18n),
    statusI18n: loc(h?.status, d.statusI18n),
    city: loc(h?.city, d.city),
    visionI18n: loc(h?.vision, d.visionI18n),
    aboutI18n: list(h?.about, d.aboutI18n, (x) => loc(x, x)),
    interestsI18n: list(h?.interests, d.interestsI18n, (x) => loc(x, x)),
    philosophyI18n: list(h?.philosophy, d.philosophyI18n, (x) => loc(x, x)),
    milestonesI18n: list(h?.milestones, d.milestonesI18n, (x) => ({ year: x.year ?? '', text: loc(x.text, x.text) })),
    lensesI18n: list(h?.lenses, d.lensesI18n, (x) => ({
      index: x.index ?? '',
      label: loc(x.label, x.label),
      title: loc(x.title, x.title),
      sub: loc(x.sub, x.sub),
      meta: x.meta ?? '',
      body: (x.body ?? []).map((b: any) => loc(b, b)),
    })) as HomeContent['lensesI18n'],
  };
}

/* ── Đang chiếu (featured reel) configured on the Trang chủ document ── */
export type CmsFeaturedWork = {
  hidden?: boolean;
  source?: 'portfolio' | 'folder' | 'custom';
  portfolio?: string;
  folderSlug?: string;
  title?: LocTx; category?: LocTx; role?: LocTx; semester?: LocTx; clientOrGear?: LocTx; quote?: LocTx;
  year?: string;
  href?: string;
  pdfUrl?: string;
  cover?: ResolvedMedia;
};
type LocTx = { vi?: string; en?: string; ko?: string };

export async function getCmsFeaturedWorks(): Promise<CmsFeaturedWork[]> {
  'use cache';
  cacheLife('minutes');
  cacheTag('sanity', 'homePage');
  try {
    const rows = await client.fetch<(Omit<CmsFeaturedWork, 'cover'> & { _key: string; coverImage?: SanityImage })[] | null>(
      `*[_id == "homePage"][0].featuredWorks[!coalesce(folder->anTamThoi, false)]{ _key, hidden, source, portfolio, "folderSlug": folder->slug.current, title, category, role, semester, clientOrGear, quote, year, href, pdfUrl, coverImage ${IMAGE} }`,
    );
    return (rows ?? []).map(({ coverImage, _key, ...r }) => ({ ...r, cover: toMedia(coverImage, r.title?.vi ?? '', `featured-${_key}`) }));
  } catch {
    return [];
  }
}

/* ── Contact (Trang chủ > Liên hệ), falls back to src/data/profile.ts ── */
import { profile as profileDefaults } from '@/data/profile';
export type Contact = { email: string; emailSchool: string; phone: string; instagram: string; instagramMain: string; facebook: string; facebookLabel: string; linkedinUrl: string; linkedinLabel: string };

export async function getContact(): Promise<Contact> {
  'use cache';
  cacheLife('minutes');
  cacheTag('sanity', 'homePage');
  let c: Partial<Contact> | null = null;
  try {
    c = await client.fetch<Partial<Contact> | null>(`*[_id == "homePage"][0]{ email, emailSchool, phone, instagram, instagramMain, facebook, facebookLabel, linkedinUrl, linkedinLabel }`);
  } catch {
    c = null;
  }
  const p = profileDefaults;
  return {
    email: c?.email || p.email,
    emailSchool: c?.emailSchool || p.emailSchool,
    phone: c?.phone || p.phone,
    instagram: c?.instagram || p.instagram,
    instagramMain: c?.instagramMain || p.instagramMain,
    facebook: c?.facebook || p.facebook,
    facebookLabel: c?.facebookLabel || p.facebookLabel,
    linkedinUrl: c?.linkedinUrl || p.linkedin,
    linkedinLabel: c?.linkedinLabel || p.linkedinLabel,
  };
}

/* ── Case studies (/portfolios/[slug]) ── */
type Loc = { vi?: string; en?: string; ko?: string };
export type CaseBlock =
  | { _type: 'narrativeText'; _key: string; heading?: Loc; body?: Loc; image?: ResolvedMedia }
  | { _type: 'splitImage'; _key: string; left?: ResolvedMedia; right?: ResolvedMedia; caption?: Loc }
  | { _type: 'artifactHotspot'; _key: string; image?: ResolvedMedia; caption?: Loc; spots: { x: number; y: number; label?: Loc }[] }
  | { _type: 'metricStrip'; _key: string; items: { value: string; label?: Loc }[] }
  | { _type: 'pullQuote'; _key: string; quote?: Loc; cite?: Loc };
export type CaseStudy = { slug: string; title: Loc; kicker?: Loc; summary?: Loc; year?: string; cover?: ResolvedMedia; meta: { label?: Loc; value?: Loc }[]; blocks: CaseBlock[] };

const CASE = `{ "slug": slug.current, title, kicker, summary, year, meta, cover ${IMAGE},
  blocks[]{ ..., image ${IMAGE}, left ${IMAGE}, right ${IMAGE} } }`;

function toCase(r: any): CaseStudy {
  const m = (img: any, key: string) => toMedia(img, r.title?.vi ?? '', key);
  return {
    slug: r.slug,
    title: r.title ?? {},
    kicker: r.kicker,
    summary: r.summary,
    year: r.year,
    cover: m(r.cover, `${r.slug}-cover`),
    meta: r.meta ?? [],
    blocks: (r.blocks ?? []).map((b: any) => ({
      ...b,
      image: b.image ? m(b.image, `${b._key}-img`) : undefined,
      left: b.left ? m(b.left, `${b._key}-l`) : undefined,
      right: b.right ? m(b.right, `${b._key}-r`) : undefined,
      spots: b.spots ?? [],
      items: b.items ?? [],
    })),
  };
}

export async function getCaseStudies(): Promise<CaseStudy[]> {
  'use cache';
  cacheLife('minutes');
  cacheTag('sanity', 'caseStudy');
  try {
    const rows = await client.fetch<any[]>(`*[_type == "caseStudy" && defined(slug.current) && !coalesce(anTamThoi, false)] | order(coalesce(order, 999) asc) ${CASE}`);
    return rows.map(toCase);
  } catch {
    return [];
  }
}

export async function getCaseStudy(slug: string): Promise<CaseStudy | null> {
  'use cache';
  cacheLife('minutes');
  cacheTag('sanity', 'caseStudy', `caseStudy:${slug}`);
  try {
    const r = await client.fetch<any>(`*[_type == "caseStudy" && slug.current == $slug && !coalesce(anTamThoi, false)][0] ${CASE}`, { slug });
    return r ? toCase(r) : null;
  } catch {
    return null;
  }
}

/* ── Tailored pitch presets (/?for=<slug>) ── */
export type PitchPreset = { slug: string; recipientLabel: string; headline?: Loc; positioning?: Loc; featuredWorks: string[]; achievements: string[] };

export async function getPresets(): Promise<PitchPreset[]> {
  'use cache';
  cacheLife('minutes');
  cacheTag('sanity', 'applicationPreset');
  try {
    const rows = await client.fetch<any[]>(`*[_type == "applicationPreset" && defined(slug.current)]{ "slug": slug.current, recipientLabel, headline, positioning, featuredWorks, "achievements": highlightedAchievements[!coalesce(@->anTamThoi, false)]->_id }`);
    return rows.map((r) => ({ ...r, featuredWorks: r.featuredWorks ?? [], achievements: (r.achievements ?? []).filter(Boolean).map((id: string) => `cms-${id}`) }));
  } catch {
    return [];
  }
}

/* ── Essays / field notes (/essays) ── */
export type Essay = {
  slug: string; type: 'editorial' | 'research'; title: Loc; subtitle?: Loc; publication?: string; publishedDate?: string; readingTime?: number;
  excerpt?: Loc; body?: Loc; cover?: ResolvedMedia; externalUrl?: string;
  photos: (ResolvedMedia & { caption?: string })[];
  abstract?: Loc; methodology?: Loc; keyFindings: Loc[]; coAuthors: string[]; citationApa?: string; pdfUrl?: string;
  rubric?: string; issue?: string; place?: string; pullQuotes: Loc[];
  plates: (ResolvedMedia & { caption?: string; plateNumber?: string; layout: 'wide' | 'portrait'; after?: number })[];
};
const ESSAY = `{ "slug": slug.current, publicationType, title, subtitle, publication, publishedDate, readingTime, excerpt, body, externalUrl, coverImage ${IMAGE}, photos[] ${IMAGE}, "captions": photos[].caption, abstract, methodology, keyFindings, coAuthors, citationApa, "pdfUrl": pdfFile.asset->url, rubric, issue, place, pullQuotes, "plates": inlinePhotos[]{ caption, plateNumber, layout, afterParagraph, "img": image ${IMAGE} } }`;
const toEssay = (r: any): Essay => ({
  ...r,
  type: r.publicationType === 'research' ? 'research' : 'editorial',
  coverImage: undefined,
  cover: toMedia(r.coverImage, r.title?.vi ?? '', `${r.slug}-cover`),
  photos: ((r.photos ?? []) as any[])
    .map((p, i) => { const m = toMedia(p, r.title?.vi ?? '', `${r.slug}-p${i}`); return m ? { ...m, caption: r.captions?.[i] ?? undefined } : null; })
    .filter(Boolean) as Essay['photos'],
  keyFindings: (r.keyFindings ?? []) as Loc[],
  pullQuotes: (r.pullQuotes ?? []) as Loc[],
  plates: ((r.plates ?? []) as any[])
    .map((p, i) => { const m = toMedia(p.img, p.caption ?? r.title?.vi ?? '', `${r.slug}-plate${i}`); return m ? { ...m, caption: p.caption ?? undefined, plateNumber: p.plateNumber ?? undefined, layout: p.layout === 'portrait' ? 'portrait' : 'wide', after: typeof p.afterParagraph === 'number' ? p.afterParagraph : undefined } : null; })
    .filter(Boolean) as Essay['plates'],
  coAuthors: (r.coAuthors ?? []) as string[],
});

export async function getEssays(): Promise<Essay[]> {
  'use cache';
  cacheLife('minutes');
  cacheTag('sanity', 'essay');
  try {
    return (await client.fetch<any[]>(`*[_type == "essay" && defined(slug.current) && !coalesce(anTamThoi, false)] | order(publishedDate desc) ${ESSAY}`)).map(toEssay);
  } catch {
    return [];
  }
}

export async function getEssay(slug: string): Promise<Essay | null> {
  'use cache';
  cacheLife('minutes');
  cacheTag('sanity', 'essay');
  try {
    const r = await client.fetch<any>(`*[_type == "essay" && slug.current == $slug && !coalesce(anTamThoi, false)][0] ${ESSAY}`, { slug });
    return r ? toEssay(r) : null;
  } catch {
    return null;
  }
}

/* ── CV (Studio > CV & Năm học), falls back to src/data/cv.ts ── */
export async function getCv(): Promise<CvData & { level: number }> {
  'use cache';
  cacheLife('minutes');
  cacheTag('sanity', 'cvSettings');
  let r: any = null;
  try {
    r = await client.fetch<any>(`*[_id == "cvSettings"][0]{ title, summary, education, experience, certificates, interests, address, birthDate, "photoUrl": coalesce(cvIdPhoto.asset->url, photo.asset->url) }`);
  } catch {
    r = null;
  }
  const d = CV_DEFAULT;
  const has = (v: any) => (Array.isArray(v) ? v.length > 0 : v && (typeof v !== 'object' || Object.values(v).some(Boolean)));
  return {
    title: has(r?.title) ? r.title : d.title,
    summary: has(r?.summary) ? r.summary : d.summary,
    education: has(r?.education) ? r.education : d.education,
    experience: has(r?.experience) ? r.experience : d.experience,
    certificates: has(r?.certificates) ? r.certificates : d.certificates,
    interests: r?.interests || d.interests,
    address: r?.address || undefined,
    birthDate: r?.birthDate || undefined,
    photoId: d.photoId,
    photoUrl: r?.photoUrl || undefined,
    level: await getStudyLevel(),
  };
}
