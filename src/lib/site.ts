const DEFAULT_ORIGIN = 'https://telefilms.netlify.app';

export const SITE_NAME = 'Telefilms';

/** Meta title: keyword al inicio, ~50–60 caracteres (guía SEO 2026). */
export const SITE_TITLE =
  'Telefilms — Streaming de cine y colecciones curadas';

/** Meta description: única, con CTA implícito, ≤155 caracteres. */
export const SITE_DESCRIPTION =
  'Telefilms es tu plataforma de streaming con películas en tendencia, estrenos, colecciones temáticas y editorial de cine. Explora el catálogo y guarda tus favoritos.';

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_ORIGIN;
  return raw.replace(/\/$/, '');
}
