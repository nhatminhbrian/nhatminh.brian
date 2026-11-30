import type { Metadata } from 'next';
import { CvView } from '@/components/cv/CvView';
import { resolve } from '@/lib/content';
import { getCmsAchievements, getContact, getCv } from '@/sanity/fetch';

export const metadata: Metadata = { title: 'CV - Nguyễn Nhật Minh', description: 'One-page CV in three locked formats (VI with photo, EN, KO 이력서), printable as A4.' };

/** Single-source CV: Studio > CV & Năm học, plus every achievement starred as Nổi bật (Highlights). */
export default async function CvPage() {
  const [achievements, contact, cv] = await Promise.all([getCmsAchievements(), getContact(), getCv()]);
  // hidden items are already dropped by the query; numbered milestones (featuredOrder 1, 2, 3...) lead, the rest keep the archive order
  const starred = achievements
    .filter((a) => a.highlight && a.category !== 'Chứng chỉ')
    .toSorted((a, b) => (a.featuredOrder ?? 999) - (b.featuredOrder ?? 999))
    .slice(0, 10);
  const photo = resolve({ id: cv.photoId, alt: 'Nguyễn Nhật Minh' });
  return <CvView cv={cv} contact={contact} starred={starred} photo={{ src: photo.src, blur: photo.blur }} />;
}
