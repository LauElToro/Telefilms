import type { Film } from '@/types';
import { cmsGetPublishedFilms } from '@/lib/cms/films';

export type HomeFilmRows = {
  trending: Film[];
  newReleases: Film[];
  awardWinning: Film[];
};

const LIMIT = 16;

function rowsFromCatalog(all: Film[]): HomeFilmRows {
  const trending = all.slice(0, Math.min(LIMIT, all.length));
  const newReleases = [...all].reverse().slice(0, Math.min(LIMIT, all.length));
  let awardWinning = all.slice(2, 6);
  if (awardWinning.length === 0) awardWinning = all.slice(0, 4);
  awardWinning = awardWinning.slice(0, Math.min(LIMIT, awardWinning.length));
  return { trending, newReleases, awardWinning };
}

export async function cmsGetHomeFilmRows(
  locale: string,
  preloadedCatalog?: Film[],
): Promise<HomeFilmRows> {
  const all = preloadedCatalog ?? (await cmsGetPublishedFilms(locale));
  return rowsFromCatalog(all);
}
