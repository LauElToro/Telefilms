export type Utm = { source: string; medium: string | null; campaign: string | null };

const SESSION_KEY = 'df_utm';
const VALUE_MAX = 120;

function clean(v: string | null | undefined): string | null {
  const s = (v ?? '').trim().toLowerCase().slice(0, VALUE_MAX);
  return s || null;
}

/** Sin `utm_source` no hay campaña: `medium` y `campaign` solos no alcanzan para atribuir. */
export function utmFromSearch(search: string | URLSearchParams): Utm | null {
  const p = typeof search === 'string' ? new URLSearchParams(search) : search;
  const source = clean(p.get('utm_source'));
  if (!source) return null;
  return { source, medium: clean(p.get('utm_medium')), campaign: clean(p.get('utm_campaign')) };
}

export function utmFromBody(raw: unknown): Utm | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const source = clean(typeof o.source === 'string' ? o.source : null);
  if (!source) return null;
  return {
    source,
    medium: clean(typeof o.medium === 'string' ? o.medium : null),
    campaign: clean(typeof o.campaign === 'string' ? o.campaign : null),
  };
}

/** Saca los `utm_*` del query: así una misma página no aparece repetida por campaña en el dashboard. */
export function stripUtm(search: string): string {
  const p = new URLSearchParams(search);
  for (const key of [...p.keys()]) {
    if (key.toLowerCase().startsWith('utm_')) p.delete(key);
  }
  return p.toString();
}

export function rememberSessionUtm(utm: Utm) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(utm));
  } catch {
    /* ignore */
  }
}

export function readSessionUtm(): Utm | null {
  try {
    return utmFromBody(JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null'));
  } catch {
    return null;
  }
}
