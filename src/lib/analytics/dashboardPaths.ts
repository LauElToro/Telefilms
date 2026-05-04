/** `/es/film/cuid` o `/en/film/cuid` → id */
export function extractFilmIdFromAnalyticsPath(path: string): string | null {
  const m = /\/(?:es|en)\/film\/([^/?#]+)/.exec(path);
  return m?.[1]?.trim() || null;
}

export function parseBrowseParamsFromPath(path: string): {
  q: string | null;
  genres: string[];
} {
  const qm = path.indexOf('?');
  if (qm < 0) return { q: null, genres: [] };
  try {
    const sp = new URLSearchParams(path.slice(qm));
    const q = sp.get('q')?.trim() || null;
    const g = sp.get('genres');
    const genres = g
      ? g
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    return { q, genres };
  } catch {
    return { q: null, genres: [] };
  }
}

export function isBrowsePath(path: string): boolean {
  return /\/(?:es|en)\/browse/.test(path);
}

export function collectFilmIdsFromPaths(paths: string[]): string[] {
  const ids = new Set<string>();
  for (const p of paths) {
    const id = extractFilmIdFromAnalyticsPath(p);
    if (id) ids.add(id);
  }
  return [...ids];
}

/**
 * Título legible para el panel (rutas con film, browse con filtros, home).
 */
export function formatAnalyticsPathLabel(
  path: string,
  filmTitleById: Map<string, string>,
): { title: string; detail: string } {
  const filmId = extractFilmIdFromAnalyticsPath(path);
  if (filmId) {
    const t = filmTitleById.get(filmId);
    return {
      title: t ? `Película: ${t}` : `Película (${filmId.slice(0, 8)}…)`,
      detail: path.split('?')[0] ?? path,
    };
  }
  if (isBrowsePath(path)) {
    const { q, genres } = parseBrowseParamsFromPath(path);
    const parts: string[] = ['Nuestro catálogo'];
    if (q) parts.push(`búsqueda «${q}»`);
    if (genres.length) parts.push(`géneros: ${genres.join(', ')}`);
    return {
      title: parts.join(' · '),
      detail: path.length > 96 ? `${path.slice(0, 93)}…` : path,
    };
  }
  const base = path.split('?')[0] ?? path;
  if (base === '/es' || base === '/en') {
    return { title: base === '/es' ? 'Inicio (ES)' : 'Inicio (EN)', detail: base };
  }
  return { title: base.replace(/^\/(es|en)\//, ''), detail: path.length > 88 ? `${path.slice(0, 85)}…` : path };
}
