import type { Film } from '@/types';
import { cmsGetPublishedFilms } from '@/lib/cms/films';

export type HomeFilmRows = {
  /** Cada elemento es un carrusel de exactamente 10 ítems (ver `chunkFilmsForHomeCarousels`). */
  trending: Film[][];
  newReleases: Film[][];
  awardWinning: Film[][];
};

/** Tamaño de bloque para carruseles del home (el banner / Hero no usa esto). */
export const HOME_CAROUSEL_SIZE = 10;

/**
 * Solo filas de exactamente 10 títulos. Si al trocear sobran menos de 10, no se muestran.
 * Ej.: 25 películas → 2 carruseles; 9 → ninguno en esa sección.
 */
export function chunkFilmsForHomeCarousels(films: Film[]): Film[][] {
  if (films.length < HOME_CAROUSEL_SIZE) return [];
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
