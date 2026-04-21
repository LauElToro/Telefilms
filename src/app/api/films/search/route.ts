import { NextRequest, NextResponse } from 'next/server';
import { cmsGetPublishedFilms } from '@/lib/cms/films';
import { BROWSE_FUZZY_MIN_SCORE, filmSearchScore } from '@/lib/filmSearch';
import { routing } from '@/i18n/routing';

export const runtime = 'nodejs';

type SearchHit = {
  id: string;
  title: string;
  year: number;
  thumbnail: string;
  score: number;
};

/**
 * Autocompletado de búsqueda (navbar): títulos con similitud ≥ umbral de explorar.
 */
export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get('q') ?? '').trim();
  const localeRaw = req.nextUrl.searchParams.get('locale') ?? routing.defaultLocale;
  const locale = routing.locales.includes(localeRaw as (typeof routing.locales)[number])
    ? localeRaw
    : routing.defaultLocale;

  if (q.length < 2) {
    return NextResponse.json({ results: [] as SearchHit[] });
  }

  try {
    const films = await cmsGetPublishedFilms(locale);
    const min = BROWSE_FUZZY_MIN_SCORE;
    const results: SearchHit[] = films
      .map((f) => ({ film: f, score: filmSearchScore(f, q) }))
      .filter((x) => x.score >= min)
      .sort((a, b) => b.score - a.score || a.film.title.localeCompare(b.film.title, locale))
      .slice(0, 8)
      .map(({ film, score }) => ({
        id: film.id,
        title: film.title,
        year: film.year,
        thumbnail: film.thumbnail,
        score,
      }));
    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ error: 'search_failed' }, { status: 500 });
  }
}
