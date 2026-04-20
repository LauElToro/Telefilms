import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/site';

/**
 * No bloquear crawlers de LLMs (GPTBot, ClaudeBot, PerplexityBot) salvo decisión explícita.
 * @see Guía SEO & GEO 2026 — Eleven
 */
export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
