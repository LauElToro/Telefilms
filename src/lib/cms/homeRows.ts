import type { Film } from '@/types';
import {
  HOME_SECTION_IDS,
  HOME_SECTION_LABELS,
  type HomeSectionId,
} from '@/constants/homeSections';
import { cmsGetPublishedFilms } from '@/lib/cms/films';

export type HomeFilmRows = {
  trending: Film[];
  newReleases: Film[];
  awardWinning: Film[];
  becauseYouWatched: Film[];
  /** Título secundario para la fila «Porque viste…». */
  becauseCatalogTitle: string;
};

const LIMIT = 16;

function fallbackFromCatalog(all: Film[]): Omit<HomeFilmRows, 'becauseCatalogTitle'> {
  const trending = all.slice(0, 8);
  const newReleases = [...all].reverse();
  const award = all.slice(2, 6);
  const awardWinning = award.length ? award : all.slice(0, 4);
  const becauseYouWatched = all.slice(0, 4);
  return { trending, newReleases, awardWinning, becauseYouWatched };
}

function pick(all: Film[], key: HomeSectionId, fallback: Film[]): Film[] {
  const picked = all.filter((f) => f.homeSections?.includes(key));
  if (picked.length > 0) return picked.slice(0, LIMIT);
  return fallback;
}

export async function cmsGetHomeFilmRows(
  locale: string,
  preloadedCatalog?: Film[],
): Promise<HomeFilmRows> {
  const all = preloadedCatalog ?? (await cmsGetPublishedFilms(locale));
  const fb = fallbackFromCatalog(all);
  const becauseYouWatched = pick(all, 'becauseYouWatched', fb.becauseYouWatched);
  const becauseCatalogTitle =
    becauseYouWatched[1]?.title ?? becauseYouWatched[0]?.title ?? all[1]?.title ?? all[0]?.title ?? '—';

  return {
    trending: pick(all, 'trending', fb.trending),
    newReleases: pick(all, 'newReleases', fb.newReleases),
    awardWinning: pick(all, 'awardWinning', fb.awardWinning),
    becauseYouWatched,
    becauseCatalogTitle,
  };
}

export function formatHomeSectionsBadges(json: string | null | undefined): string {
  let list: string[] = [];
  try {
    const p = JSON.parse(json ?? '[]');
    if (Array.isArray(p)) list = p.filter((x): x is string => typeof x === 'string');
  } catch {
    return '—';
  }
  if (!list.length) return 'Auto';
  return list
    .filter((id): id is HomeSectionId => (HOME_SECTION_IDS as readonly string[]).includes(id))
    .map((id) => HOME_SECTION_LABELS[id])
    .join(', ');
}
