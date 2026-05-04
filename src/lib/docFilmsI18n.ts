import type { Film } from '@/types';
import docFilms from '../../prisma/seed-data/doc-films.json';
import { extractYoutubeVideoId } from '@/lib/youtube';

export type DocFilmRow = (typeof docFilms)[number];

function picsum(slug: string, w: number, h: number) {
  return `https://picsum.photos/seed/tlfs-${slug}/${w}/${h}`;
}

/** Catálogo demo / seed: fila JSON con textos ES + campos `*En` para `/en`. */
export function mapDocRowToFilm(row: DocFilmRow, locale: string, id: string): Film {
  const useEn = (locale === 'en' || locale.toLowerCase().startsWith('en-')) && Boolean(row.titleEn);
  const descBody = useEn && row.descriptionEn ? row.descriptionEn : row.description;
  const genres = useEn && row.genresEn?.length ? row.genresEn : row.genres;
  const durationRaw = useEn && row.durationEn ? row.durationEn : row.duration;
  const directorLine = useEn && row.directorEn ? row.directorEn : row.director;
  const castLine = useEn && row.castTextEn ? row.castTextEn : row.cast;

  return {
    id,
    title: useEn ? (row.titleEn as string) : row.title,
    subtitle: useEn ? row.subtitleEn ?? undefined : row.subtitle ?? undefined,
    year: row.year,
    director: directorLine,
    thumbnail: picsum(row.slug, 600, 900),
    backdrop: picsum(`${row.slug}-bg`, 1920, 1080),
    rating: '—',
    duration: durationRaw?.trim() ? durationRaw.trim() : '—',
    genres,
    description: descBody,
    cast: castLine,
    videoUrl: row.trailerUrl,
    avgRating: 4.5,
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
