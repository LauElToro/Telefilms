import type { Film } from '@/types';
import docFilms from '../../prisma/seed-data/doc-films.json';
import { extractYoutubeVideoId } from '@/lib/youtube';

export type DocFilmRow = (typeof docFilms)[number] & {
  homeSections?: string[];
};

function picsum(slug: string, w: number, h: number) {
  return `https://picsum.photos/seed/tlfs-${slug}/${w}/${h}`;
}

/** Catálogo demo / seed: fila JSON con textos ES + campos `*En` para `/en`. */
export function mapDocRowToFilm(row: DocFilmRow, locale: string, id: string): Film {
  const useEn = locale === 'en' && Boolean(row.titleEn);
  const castLabel = useEn ? 'Cast' : 'Reparto';
  const descBody = useEn && row.descriptionEn ? row.descriptionEn : row.description;
  const genres = useEn && row.genresEn?.length ? row.genresEn : row.genres;
  const homeSections =
    Array.isArray(row.homeSections) && row.homeSections.length
      ? row.homeSections.filter((x): x is string => typeof x === 'string')
      : undefined;

  return {
    id,
    title: useEn ? (row.titleEn as string) : row.title,
    subtitle: useEn ? row.subtitleEn ?? undefined : row.subtitle ?? undefined,
    year: row.year,
    director: row.director,
    thumbnail: picsum(row.slug, 600, 900),
    backdrop: picsum(`${row.slug}-bg`, 1920, 1080),
    rating: '—',
    duration: '—',
    genres,
    description: `${castLabel}: ${row.cast}\n\n${descBody}`,
    videoUrl: row.trailerUrl,
    avgRating: 4.5,
    homeSections,
  };
}

export function findDocFilmByTrailerRef(
  videoUrl: string | null | undefined,
  youtubeTrailerId: string | null | undefined,
): DocFilmRow | undefined {
  const needle =
    (videoUrl && extractYoutubeVideoId(videoUrl)) || youtubeTrailerId?.trim() || null;
  if (!needle) return undefined;
  return (docFilms as DocFilmRow[]).find(
    (d) => extractYoutubeVideoId(d.trailerUrl) === needle,
  );
}
