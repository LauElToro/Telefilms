import type { CatalogFilm } from '@/types';

/** Umbral de similitud (0–1) para búsqueda difusa en catálogo / navbar. */
export const BROWSE_FUZZY_MIN_SCORE = 0.8;

const DEFAULT_MIN_SCORE = BROWSE_FUZZY_MIN_SCORE;

/** Minúsculas, sin acentos, alfanumérico para comparar. */
export function normalizeSearchText(s: string): string {
  return String(s)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  let prev = new Array<number>(n + 1);
  let cur = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    cur[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, cur] = [cur, prev];
  }
  return prev[n];
}

/** Similitud 0–1 por Levenshtein normalizado (cadenas cortas). */
function normalizedSimilarity(a: string, b: string): number {
  if (!a.length || !b.length) return 0;
  if (a === b) return 1;
  const d = levenshtein(a, b);
  return 1 - d / Math.max(a.length, b.length);
}

/** Mejor coincidencia de un token contra un texto largo (subcadena + tokens + ventana). */
function tokenScoreAgainstText(token: string, textNorm: string): number {
  if (!token.length) return 1;
  if (!textNorm.length) return 0;
  if (textNorm.includes(token)) return 1;

  let best = 0;
  const parts = textNorm.split(/[\s,;·|]+/).filter((p) => p.length > 0);
  for (const p of parts) {
    best = Math.max(best, normalizedSimilarity(token, p));
    if (p.includes(token) || token.includes(p)) best = Math.max(best, 0.92);
  }

  const win = Math.min(token.length + 2, textNorm.length);
  for (let len = token.length; len <= win && len <= textNorm.length; len++) {
    for (let i = 0; i + len <= textNorm.length; i++) {
      const slice = textNorm.slice(i, i + len);
      best = Math.max(best, normalizedSimilarity(token, slice));
    }
  }

  return best;
}

/** Puntuación 0–1: promedio de tokens de la consulta contra un campo. */
function queryAgainstField(queryNorm: string, fieldRaw: string): number {
  const field = normalizeSearchText(fieldRaw);
  if (!queryNorm.length) return 1;
  if (!field.length) return 0;
  const tokens = queryNorm.split(/\s+/).filter(Boolean);
  if (!tokens.length) return 1;

  let sum = 0;
  for (const t of tokens) {
    sum += tokenScoreAgainstText(t, field);
  }
  return sum / tokens.length;
}

/**
 * Puntuación global de la consulta contra la ficha (título, subtítulo, director, reparto, géneros).
 * Se toma el máximo entre “todo junto” y el mejor campo, para tolerar nombres en un solo campo.
 */
export function filmSearchScore(film: CatalogFilm, query: string): number {
  const q = normalizeSearchText(query);
  if (!q.length) return 1;

  const title = normalizeSearchText(film.title);
  const subtitle = normalizeSearchText(film.subtitle ?? '');
  const director = normalizeSearchText(film.director);
  const cast = normalizeSearchText(film.cast ?? '');
  const genres = normalizeSearchText(film.genres.join(' '));
  const blob = `${title} ${subtitle} ${director} ${cast} ${genres}`;

  const perField = [
    queryAgainstField(q, film.title),
    queryAgainstField(q, film.subtitle ?? ''),
    queryAgainstField(q, film.director),
    queryAgainstField(q, film.cast ?? ''),
    queryAgainstField(q, film.genres.join(' ')),
  ];
  const onBlob = queryAgainstField(q, blob);

  return Math.max(onBlob, ...perField);
}

export function filmMatchesBrowseQuery(
  film: CatalogFilm,
  query: string,
  minScore: number = DEFAULT_MIN_SCORE,
): boolean {
  const q = query.trim();
  if (!q) return true;
  return filmSearchScore(film, q) >= minScore;
}
