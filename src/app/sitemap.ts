import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/site';
import { routing } from '@/i18n/routing';
import { EDITORIAL_IDS, FILM_IDS } from '@/data/mockData';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const lastModified = new Date();
  const entries: MetadataRoute.Sitemap = [];

  const staticPaths = ['', '/browse', '/collections', '/editorial', '/contact'];

  for (const locale of routing.locales) {
    for (const suffix of staticPaths) {
      entries.push({
        url: `${base}/${locale}${suffix || ''}`,
        lastModified,
        changeFrequency: 'weekly',
        priority: suffix === '' && locale === routing.defaultLocale ? 1 : 0.85,
      });
    }
    for (const id of EDITORIAL_IDS) {
      entries.push({
        url: `${base}/${locale}/editorial/${id}`,
        lastModified,
        changeFrequency: 'monthly',
        priority: 0.7,
      });
    }
    for (const id of FILM_IDS) {
      entries.push({
        url: `${base}/${locale}/film/${id}`,
        lastModified,
        changeFrequency: 'monthly',
        priority: 0.75,
      });
    }
  }

  return entries;
}
