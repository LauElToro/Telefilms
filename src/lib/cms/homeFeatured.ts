import type { Film } from '@/types';

export const HOME_SECTION_FEATURED = 'featured';
export const HOME_FEATURED_LIMIT = 2;

type PreferredSlide = { kind: string; film?: Film };

export function homeSectionsIncludeFeatured(json: string | null | undefined): boolean {
  try {
    const value = JSON.parse(json || '[]');
    return Array.isArray(value) && value.includes(HOME_SECTION_FEATURED);
  } catch {
    return false;
  }
}

export function homeSectionsJsonWithFeatured(
  currentJson: string | null | undefined,
  featured: boolean,
): string {
  let sections: string[] = [];
  try {
    const value = JSON.parse(currentJson || '[]');
    if (Array.isArray(value)) {
      sections = value.filter((item) => typeof item === 'string' && item !== HOME_SECTION_FEATURED);
    }
  } catch {
    sections = [];
  }
  if (featured) sections.push(HOME_SECTION_FEATURED);
  return JSON.stringify(sections);
}

export function pickFeaturedHomeFilms(
  catalog: Film[],
  heroSlides: PreferredSlide[] = [],
  limit = HOME_FEATURED_LIMIT,
): Film[] {
  const picked: Film[] = [];
  const used = new Set<string>();

  const push = (film: Film | undefined) => {
    if (!film || used.has(film.id) || picked.length >= limit) return;
    if (!film.backdrop && !film.thumbnail) return;
    picked.push(film);
    used.add(film.id);
  };

  for (const film of catalog.filter((item) => item.featuredOnHome)) push(film);

  for (const slide of heroSlides) {
    const heroFilm = slide.kind === 'film' ? slide.film : undefined;
    if (!heroFilm) continue;
    push(catalog.find((item) => item.id === heroFilm.id) ?? heroFilm);
  }

  const rest = [...catalog]
    .filter((film) => !used.has(film.id))
    .sort((a, b) => b.year - a.year || (b.avgRating ?? 0) - (a.avgRating ?? 0));
  for (const film of rest) push(film);

  return picked.slice(0, limit);
}
