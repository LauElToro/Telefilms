import type { Film } from '@/types';
import { cmsGetPublishedFilms } from '@/lib/cms/films';

export type HomeFilmRows = {
  /** Cada elemento es un carrusel (máx. 10 ítems; ver `chunkFilmsForHomeCarousels`). */
  trending: Film[][];
  newReleases: Film[][];
  awardWinning: Film[][];
};

/** Tamaño de bloque para carruseles del home (el banner / Hero no usa esto). */
export const HOME_CAROUSEL_SIZE = 10;

/**
 * Reglas: bloques de hasta 10. Si hay menos de 10 títulos en total, un solo carrusel con todos.
 * Si hay 10 o más, solo filas completas de 10 (21–29 títulos → 2 carruseles, se descarta el resto).
 */
export function chunkFilmsForHomeCarousels(films: Film[]): Film[][] {
  if (films.length === 0) return [];
  if (films.length < HOME_CAROUSEL_SIZE) return [films];
  const rows: Film[][] = [];
  for (let i = 0; i + HOME_CAROUSEL_SIZE <= films.length; i += HOME_CAROUSEL_SIZE) {
    rows.push(films.slice(i, i + HOME_CAROUSEL_SIZE));
  }
  return rows;
}

function flattenHomeChunks(chunks: Film[][]): Film[] {
  return chunks.flat();
}

function collectIds(films: Film[]): Set<string> {
  return new Set(films.map((f) => f.id));
}

/**
 * Tendencia → novedades → premiadas, sin repetir títulos entre carruseles.
 */
function rowsFromCatalog(all: Film[]): HomeFilmRows {
  const trending = chunkFilmsForHomeCarousels(all);
  const used = collectIds(flattenHomeChunks(trending));

  const newSource = [...all].reverse().filter((f) => !used.has(f.id));
  const newReleases = chunkFilmsForHomeCarousels(newSource);
  for (const f of flattenHomeChunks(newReleases)) used.add(f.id);

  const awardSorted = [...all]
    .filter((f) => !used.has(f.id))
    .sort((a, b) => (b.avgRating ?? 0) - (a.avgRating ?? 0) || b.year - a.year);
  const awardWinning = chunkFilmsForHomeCarousels(awardSorted);

  return { trending, newReleases, awardWinning };
}

export async function cmsGetHomeFilmRows(
  locale: string,
  preloadedCatalog?: Film[],
): Promise<HomeFilmRows> {
  const all = preloadedCatalog ?? (await cmsGetPublishedFilms(locale));
  return rowsFromCatalog(all);
}
