import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://florida24.vercel.app';

  const staticRoutes = [
    '',
    '/about-us',
    '/contact-us',
    '/sitemap',
    '/terms',
    '/privacy',
    '/cookies',
    '/editorial-policy',
    '/advertise',
    '/newsletters',
    '/category/world',
    '/category/world-politics',
    '/category/companies',
    '/category/startups',
    '/category/markets',
    '/category/economy',
    '/category/finance',
    '/category/technology',
    '/category/industries',
    '/category/leaders',
    '/category/europe',
    '/category/asia',
    '/category/congress',
    '/category/white-house',
    '/category/election',
    '/category/united-nations',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1.0 : route.startsWith('/category') ? 0.8 : 0.5,
  }));

  return staticRoutes;
}
