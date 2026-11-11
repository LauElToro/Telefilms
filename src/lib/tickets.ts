import type { CountryCode } from '@/lib/countries';

export type TicketLink = { name: string; url: string };

const NAME_MAX = 40;
const LINKS_MAX = 12;

/** Cadenas habituales de cada país, para no tipearlas cada vez. Se puede agregar cualquier otra. */
export const CINEMA_SUGGESTIONS: Record<CountryCode, string[]> = {
  AR: ['Cinemark Hoyts', 'Cinépolis', 'Showcase', 'Atlas Cines'],
  MX: ['Cinépolis', 'Cinemex'],
  CL: ['Cinemark', 'Cinépolis', 'Cineplanet', 'Muvix'],
  PE: ['Cinépolis', 'Cinemark', 'Cineplanet', 'Movie Time', 'Cine Star', 'UVK'],
  CO: ['Cine Colombia', 'Cinemark', 'Cinépolis', 'Procinal', 'Royal Films'],
  BO: ['Cinemark', 'Multicine', 'Cine Center'],
  UY: ['Movie', 'Grupocine', 'Life Cinemas'],
  PY: ['Cinemark'],
  EC: ['Supercines', 'Cinemark', 'Multicines'],
  ES: ['Cinesa', 'Yelmo', 'Kinépolis', 'Ocine'],
};

export function normalizeTicketUrl(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    if (!u.hostname.includes('.')) return null;
    return u.toString();
  } catch {
    return null;
  }
}

/** Descarta filas sin nombre o con URL inválida. `null` si `raw` no es una lista. */
export function parseTicketLinks(raw: unknown): TicketLink[] | null {
  if (!Array.isArray(raw)) return null;
  const out: TicketLink[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const name = String(o.name ?? '').trim().slice(0, NAME_MAX);
    const url = normalizeTicketUrl(String(o.url ?? ''));
    if (name && url) out.push({ name, url });
    if (out.length >= LINKS_MAX) break;
  }
  return out;
}

export function ticketLinksFromJson(json: string | null | undefined): TicketLink[] {
  if (!json) return [];
  try {
    return parseTicketLinks(JSON.parse(json)) ?? [];
  } catch {
    return [];
  }
}

/** Fecha `YYYY-MM-DD` del panel → mediodía UTC, así no cambia de día en ningún huso horario. */
export function releaseDateFromInput(raw: unknown): Date | null {
  if (typeof raw !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12));
  return Number.isFinite(d.getTime()) ? d : null;
}

export function releaseDateToInput(d: Date | string | null | undefined): string {
  if (!d) return '';
  const date = typeof d === 'string' ? new Date(d) : d;
  return Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 10) : '';
}

/** Marca el link al cine para que en su analítica se vea que la venta vino de Diamond Films. */
export function withTicketUtm(url: string, filmId: string, country: string): string {
  try {
    const u = new URL(url);
    if (!u.searchParams.has('utm_source')) {
      u.searchParams.set('utm_source', 'diamondfilms');
      u.searchParams.set('utm_medium', 'referral');
      u.searchParams.set('utm_campaign', `ficha-${country.toLowerCase()}`);
      u.searchParams.set('utm_content', filmId);
    }
    return u.toString();
  } catch {
    return url;
  }
}
