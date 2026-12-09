import type { Metadata, Viewport } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { Suspense } from 'react';
import { AmbientBackdrop } from '@/components/AmbientBackdrop';
import { MarginaliaRails } from '@/components/MarginaliaRails';
import { RouteTheme } from '@/components/RouteTheme';
import { introGateScript } from '@/components/intro/introGate';
import { Intro } from '@/components/intro/Intro';
import { PaletteData } from '@/components/palette/PaletteData';
import { LanguageProvider } from '@/components/i18n/LanguageProvider';
import { fontVariables } from './fonts';
import { SiteAnalytics } from '@/components/SiteAnalytics';
import { profile } from '@/data/profile';
import '@fontsource/ephesis/400.css';
// Korean editorial faces (self-hosted, unicode-range sliced - only fetched when Hangul renders)
import '@fontsource/ibm-plex-sans-kr/400.css';
import '@fontsource/ibm-plex-sans-kr/500.css';
import '@fontsource/ibm-plex-sans-kr/600.css';
import '@fontsource/gowun-batang/400.css';
import '@fontsource-variable/archivo/wdth.css';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://nhatminhbrian.vercel.app'),
  title: {
    default: 'Brian · Nguyễn Nhật Minh - @_wandergraph_',
    template: '%s - Brian',
  },
  description:
    'Portfolio of Brian (Nguyễn Nhật Minh), International Economics student at the Diplomatic Academy of Viet Nam and visual storyteller behind @_wandergraph_.',
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    siteName: 'Brian · @_wandergraph_',
  },
  twitter: { card: 'summary_large_image' },
};

/*
 * Dữ liệu có cấu trúc (schema.org) để Google hiểu trang này là của ai: tên, tên khác, trường,
 * ngôn ngữ và các tài khoản mạng xã hội chính thức.
 */
const SITE = 'https://nhatminhbrian.vercel.app';
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${SITE}/#person`,
      name: profile.name,
      alternateName: [profile.alias, profile.nameEn, 'Nguyen Nhat Minh', profile.handle],
      url: SITE,
      image: `${SITE}/media/portrait/portrait-intro.webp`,
      jobTitle: 'International Economics student · Visual storyteller',
      description:
        'Sinh viên Kinh tế Quốc tế tại Học viện Ngoại giao, nhiếp ảnh gia sự kiện và người kể chuyện bằng hình ảnh (@_wandergraph_).',
      affiliation: { '@type': 'CollegeOrUniversity', name: 'Học viện Ngoại giao (Diplomatic Academy of Viet Nam)', url: 'https://dav.edu.vn' },
      address: { '@type': 'PostalAddress', addressLocality: 'Hà Nội', addressCountry: 'VN' },
      knowsLanguage: ['vi', 'en', 'ko'],
      knowsAbout: ['International Economics', 'Event photography', 'Visual communication', 'International marketing communications'],
      sameAs: [profile.instagram, profile.instagramMain, profile.facebook, profile.linkedin],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE}/#website`,
      url: SITE,
      name: 'Brian · Nguyễn Nhật Minh',
      inLanguage: ['vi', 'en', 'ko'],
      publisher: { '@id': `${SITE}/#person` },
    },
  ],
};

export const viewport: Viewport = {
  themeColor: '#070D14',
  colorScheme: 'dark',
  viewportFit: 'cover',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="vi" className={`${fontVariables} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introGateScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      </head>
      <body>
        <LanguageProvider>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-ice-100 focus:px-4 focus:py-2 focus:text-night-950"
        >
          Skip to content
        </a>
        <Suspense fallback={null}><AmbientBackdrop /></Suspense>
        <Suspense fallback={null}><MarginaliaRails /></Suspense>
        <Suspense fallback={null}><RouteTheme /></Suspense>
        <div aria-hidden className="grain" />
        <div aria-hidden className="scanlines" />
        <SiteHeader />
        <Suspense fallback={null}><Intro /></Suspense>
        <Suspense fallback={null}><PaletteData /></Suspense>
        <div className="page-canvas relative z-10 rounded-t-2xl md:rounded-t-3xl">
          <main id="main" className="pt-[calc(3.5rem+env(safe-area-inset-top))]">
          {children}
        </main>
        <SiteFooter />
        </div>
        </LanguageProvider>
        <SiteAnalytics />
      </body>
    </html>
  );
}
