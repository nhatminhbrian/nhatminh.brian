import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/studio', '/api/'] }],
    sitemap: 'https://nhatminhbrian.vercel.app/sitemap.xml',
    host: 'https://nhatminhbrian.vercel.app',
  };
}
