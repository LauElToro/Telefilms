import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/site';
import { routing } from '@/i18n/routing';
import { cmsGetAllFilmIds } from '@/lib/cms/films';
import { cmsGetAllEditorialIds } from '@/lib/cms/press';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const lastModified = new Date();
  const entries: MetadataRoute.Sitemap = [];

  const [filmIds, editorialIds] = await Promise.all([
    cmsGetAllFilmIds(),
    cmsGetAllEditorialIds(),
  ]);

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
    for (const id of editorialIds) {
      entries.push({
        url: `${base}/${locale}/editorial/${id}`,
        lastModified,
        changeFrequency: 'monthly',
        priority: 0.7,
      });
    }
    for (const id of filmIds) {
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
