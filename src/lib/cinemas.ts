import type { CountryCode } from '@/lib/countries';

export type CinemaLink = { name: string; url: string };

const NAME_MAX = 80;
const LINKS_MAX = 24;

/**
 * Cadenas y sitios por país. Fuente: cines.csv.
 * Perú traía solo las URLs; los nombres salen de esas cadenas.
 */
const DEFAULTS: Partial<Record<CountryCode, CinemaLink[]>> = {
  CO: [
    { name: 'Cine Colombia', url: 'https://www.cinecolombia.com/' },
    { name: 'Cinemark', url: 'https://www.cinemark.com.co/' },
    { name: 'Cinemas Royal', url: 'https://cinemasroyal.com/ciudades' },
    { name: 'Cinépolis', url: 'https://cinepolis.com.co/' },
    { name: 'Cineprox', url: 'https://www.cineprox.com/' },
  ],
  CL: [
    { name: 'Cinépolis', url: 'https://cinepolis.com/cl' },
    { name: 'Cinemark', url: 'https://www.cinemark.cl/' },
    { name: 'Cineplanet', url: 'https://www.cineplanet.cl/' },
    { name: 'Muvix', url: 'https://muvix.cl/browsing' },
  ],
  BO: [
    { name: 'Cinecenter', url: 'https://www.cinecenter.com.bo/' },
    { name: 'Multicine', url: 'https://www.multicine.com.bo/' },
    { name: 'Cinemark', url: 'https://www.cinemark.com.bo/' },
    { name: 'Sky Box', url: 'https://skyboxcinemas.com.bo/' },
  ],
  PE: [
    { name: 'Cineplanet', url: 'https://www.cineplanet.com.pe/' },
    { name: 'Cinemark', url: 'https://www.cinemark-peru.com/' },
    { name: 'Cinépolis', url: 'https://cinepolis.com.pe/' },
    { name: 'CineStar', url: 'https://www.cinestar.com.pe/' },
    { name: 'Movie Time', url: 'https://www.movietime.com.pe/' },
    { name: 'UVK', url: 'https://www.uvk.pe/' },
  ],
  AR: [
    { name: 'Cinemark', url: 'https://www.cinemark.com.ar/' },
    { name: 'Cinépolis', url: 'https://cinepolis.com/ar' },
    { name: 'Showcase', url: 'https://www.todoshowcase.com/' },
    { name: 'Atlas', url: 'https://www.atlascines.com/' },
    { name: 'Cinemacenter', url: 'https://www.cinemacenter.com.ar/' },
  ],
  MX: [
    { name: 'Cinépolis', url: 'https://cinepolis.com/mx' },
    { name: 'Cinemex', url: 'https://cinemex.com/' },
  ],
};

export function defaultCinemas(country: string): CinemaLink[] {
  const list = DEFAULTS[country as CountryCode] ?? [];
  return list.map((c) => ({ ...c }));
}

function asList(raw: unknown): unknown[] | null {
  if (Array.isArray(raw)) return raw;
  if (typeof raw !== 'string' || !raw.trim()) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** `null` si el valor no es una lista. Filas incompletas se descartan. */
export function parseCinemaLinks(raw: unknown): CinemaLink[] | null {
  const list = asList(raw);
  if (!list) return null;
  const out: CinemaLink[] = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const name = String(o.name ?? '').trim().slice(0, NAME_MAX);
    const url = String(o.url ?? '').trim();
    if (!name || !url) continue;
    try {
      const u = new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') continue;
      if (!u.hostname.includes('.')) continue;
      out.push({ name, url: u.toString() });
    } catch {
      continue;
    }
    if (out.length >= LINKS_MAX) break;
  }
  return out;
}
