import { getSiteUrl } from '@/lib/site';

const API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;

/** Token con permisos Zone → Zone → Read y Zone → Cache Purge → Purge (lectura de zona para resolver el id). */
export function isCloudflarePurgeConfigured(): boolean {
  if (!API_TOKEN?.trim()) return false;
  try {
    const host = new URL(getSiteUrl()).hostname.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1') return false;
  } catch {
    return false;
  }
  return true;
}

/**
 * Nombres de zona probables (apex): ej. `www.a.com` → `a.com`, `sub.a.com` → `sub.a.com` y `a.com`.
 */
function zoneNameCandidates(hostname: string): string[] {
  const h = hostname.toLowerCase().replace(/\.$/, '');
  const parts = h.split('.').filter(Boolean);
  const out: string[] = [];
  if (parts.length < 2) return [h];
  out.push(parts.join('.'));
  if (parts[0] === 'www') {
    const rest = parts.slice(1).join('.');
    if (rest && !out.includes(rest)) out.push(rest);
  }
  for (let start = 1; start < parts.length - 1; start++) {
    const candidate = parts.slice(start).join('.');
    if (!out.includes(candidate)) out.push(candidate);
  }
  return out;
}

let cachedZoneId: string | null | undefined;

/** Zone id explícito (opcional); si falta, se resuelve vía API con el hostname del sitio. */
async function getCloudflareZoneId(): Promise<string | null> {
  const fromEnv = process.env.CLOUDFLARE_ZONE_ID?.trim();
  if (fromEnv) return fromEnv;

  if (cachedZoneId !== undefined) return cachedZoneId;

  const token = API_TOKEN?.trim();
  if (!token) {
    cachedZoneId = null;
    return null;
  }

  const host = siteHostname();
  if (!host) {
    cachedZoneId = null;
    return null;
  }

  for (const name of zoneNameCandidates(host)) {
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/zones?name=${encodeURIComponent(name)}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    const json = (await res.json()) as {
      success?: boolean;
      result?: { id: string; name: string }[];
    };
    if (!res.ok || json.success === false || !json.result?.length) continue;
    const zone = json.result.find((z) => z.name === name) ?? json.result[0];
    if (zone?.id) {
      cachedZoneId = zone.id;
      return cachedZoneId;
    }
  }

  console.error('[cloudflare] No se encontró zona para el host', host);
  cachedZoneId = null;
  return null;
}

/** Convierte `/ruta` o URL absoluta en URL absoluta usando `NEXT_PUBLIC_SITE_URL`. */
export function toAbsoluteSiteUrl(pathOrUrl: string): string | null {
  const t = pathOrUrl.trim();
  if (!t) return null;
  if (t.startsWith('http://') || t.startsWith('https://')) return t;
  const base = getSiteUrl();
  const path = t.startsWith('/') ? t : `/${t}`;
  return `${base}${path}`;
}

function siteHostname(): string {
  try {
    return new URL(getSiteUrl()).hostname.toLowerCase();
  } catch {
    return '';
  }
}

/** Solo URLs cuyo host coincide con el sitio público (evita mandar a CF enlaces externos). */
export function filterUrlsOnSiteOrigin(urls: string[]): string[] {
  const host = siteHostname();
  if (!host) return [];
  return urls.filter((u) => {
    try {
      return new URL(u).hostname.toLowerCase() === host;
    } catch {
      return false;
    }
  });
}

export async function purgeCloudflareUrls(urls: string[]): Promise<{ ok: boolean; error?: string }> {
  const unique = [...new Set(urls.filter(Boolean))];
  if (unique.length === 0) return { ok: true };
  if (!isCloudflarePurgeConfigured()) return { ok: true };

  const zoneId = await getCloudflareZoneId();
  if (!zoneId) {
    return { ok: false, error: 'zone_id_unresolved' };
  }

  try {
    for (let i = 0; i < unique.length; i += 30) {
      const chunk = unique.slice(i, i + 30);
      const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ files: chunk }),
      });
      const json = (await res.json()) as { success?: boolean; errors?: unknown };
      if (!res.ok || json.success === false) {
        return {
          ok: false,
          error: typeof json.errors !== 'undefined' ? JSON.stringify(json.errors) : await res.text(),
        };
      }
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'purge_failed' };
  }
}

export type PurgeCatalogOptions = {
  /** Rutas relativas (`/uploads/…`) o URLs absolutas del mismo sitio. */
  mediaPathsOrUrls?: string[];
  filmId?: string;
  pressId?: string;
};

/**
 * Invalida el asset y páginas que suelen quedar cacheadas delante de Cloudflare
 * para que el front vea cambios al instante.
 */
export async function purgeAfterMediaOrCatalogUpdate(options: PurgeCatalogOptions): Promise<void> {
  if (!isCloudflarePurgeConfigured()) return;

  const base = getSiteUrl();
  const urls = new Set<string>();

  for (const p of options.mediaPathsOrUrls ?? []) {
    const abs = toAbsoluteSiteUrl(p);
    if (abs) urls.add(abs);
  }

  for (const path of [
    '/es',
    '/en',
    '/es/browse',
    '/en/browse',
    '/es/collections',
    '/en/collections',
  ]) {
    urls.add(`${base}${path}`);
  }

  if (options.filmId) {
    urls.add(`${base}/es/film/${options.filmId}`);
    urls.add(`${base}/en/film/${options.filmId}`);
  }

  if (options.pressId) {
    urls.add(`${base}/es/editorial`);
    urls.add(`${base}/en/editorial`);
    urls.add(`${base}/es/editorial/${options.pressId}`);
    urls.add(`${base}/en/editorial/${options.pressId}`);
  }

  const filtered = filterUrlsOnSiteOrigin([...urls]);
  const result = await purgeCloudflareUrls(filtered);
  if (!result.ok) {
    console.error('[cloudflare] purge failed', result.error);
  }
}
