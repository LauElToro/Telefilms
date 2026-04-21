import type { Collection, Editorial, Film } from '@/types';
import docFilms from '../../prisma/seed-data/doc-films.json';
import { mapDocRowToFilm, type DocFilmRow } from '@/lib/docFilmsI18n';

/** Sin `DATABASE_URL`: catálogo según `locale` (`es` | `en`) desde `doc-films.json`. */
export function getMockFilms(locale: string): Film[] {
  return (docFilms as DocFilmRow[]).map((row, i) => mapDocRowToFilm(row, locale, String(i + 1)));
}

export function getMockFilmById(id: string, locale: string): Film | undefined {
  const n = Number.parseInt(id, 10);
  if (Number.isNaN(n) || n < 1 || n > docFilms.length) return undefined;
  return mapDocRowToFilm((docFilms as DocFilmRow[])[n - 1], locale, id);
}

export function getPrincipalBannerFilms(locale: string): Film[] {
  return ['1', '2', '3', '4', '5']
    .map((bid) => getMockFilmById(bid, locale))
    .filter((f): f is Film => f != null);
}

export const PRINCIPAL_BANNER_FILM_IDS: string[] = ['1', '2', '3', '4', '5'];

export const FILM_IDS = (docFilms as DocFilmRow[]).map((_, i) => String(i + 1));

export const COLLECTIONS: Collection[] = [
  {
    id: 'c1',
    title: 'Neo-Noir Essentials',
    description: 'Shadows, rain-slicked streets, and moral ambiguity.',
    image: 'https://picsum.photos/seed/noir-coll/800/450',
    filmCount: 12,
  },
  {
    id: 'c2',
    title: 'French New Wave',
    description: 'The revolution that changed cinema forever.',
    image: 'https://picsum.photos/seed/french-coll/800/450',
    filmCount: 8,
  },
  {
    id: 'c3',
    title: 'Modern Masterpieces',
    description: 'The best of the 21st century, curated by our editors.',
    image: 'https://picsum.photos/seed/modern-coll/800/450',
    filmCount: 24,
  },
];

export const EDITORIALS: Editorial[] = [
  {
    id: 'e1',
    title: 'The Architecture of Silence',
    subtitle: 'How Sofia Coppola uses space to define loneliness.',
    author: 'Julian Barnes',
    date: 'Oct 12, 2024',
    image: 'https://picsum.photos/seed/editorial1/1200/600',
    category: 'Analysis',
    externalUrl: '',
  },
  {
    id: 'e2',
    title: 'Rediscovering the 70s',
    subtitle: 'Why the era of gritty realism is making a comeback.',
    author: 'Sarah Jenkins',
    date: 'Oct 10, 2024',
    image: 'https://picsum.photos/seed/editorial2/1200/600',
    category: 'History',
    externalUrl: '',
  },
];

export function getEditorialById(id: string): Editorial | undefined {
  return EDITORIALS.find((e) => e.id === id);
}

export const EDITORIAL_IDS = EDITORIALS.map((e) => e.id);
