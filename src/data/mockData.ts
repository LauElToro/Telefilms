import type { Film, Collection, Editorial } from '@/types';

export const FILMS: Film[] = [
  {
    id: '1',
    title: 'The Midnight Echo',
    year: 2024,
    director: 'Elena Vance',
    thumbnail: 'https://picsum.photos/seed/midnight/600/900',
    backdrop: 'https://picsum.photos/seed/midnight-bg/1920/1080',
    rating: 'PG-13',
    duration: '2h 15m',
    genres: ['Sci-Fi', 'Drama'],
    description: 'A lonely radio operator in a remote arctic station begins receiving signals from a future that no longer exists.',
    youtubeTrailerId: 'M7lc1UVf-VE',
    avgRating: 4.7,
  },
  {
    id: '2',
    title: 'Neon Noir',
    year: 2023,
    director: 'Marcus Thorne',
    thumbnail: 'https://picsum.photos/seed/neon/600/900',
    backdrop: 'https://picsum.photos/seed/neon-bg/1920/1080',
    rating: 'R',
    duration: '1h 58m',
    genres: ['Thriller', 'Crime'],
    description: 'In a city where memories are a currency, a private investigator hunts for a stolen childhood.',
    youtubeTrailerId: 'M7lc1UVf-VE',
    avgRating: 4.5,
  },
  {
    id: '3',
    title: 'The Silent Garden',
    year: 2022,
    director: 'Sofia Coppola',
    thumbnail: 'https://picsum.photos/seed/garden/600/900',
    backdrop: 'https://picsum.photos/seed/garden-bg/1920/1080',
    rating: 'G',
    duration: '1h 42m',
    genres: ['Romance', 'Art'],
    description:
      'A visual poem exploring the relationship between a reclusive painter and the light that filters through her workshop.',
    youtubeTrailerId: 'M7lc1UVf-VE',
    avgRating: 4.2,
  },
  {
    id: '4',
    title: 'Velocity',
    year: 2024,
    director: 'James Mangold',
    thumbnail: 'https://picsum.photos/seed/speed/600/900',
    backdrop: 'https://picsum.photos/seed/speed-bg/1920/1080',
    rating: 'PG-13',
    duration: '2h 05m',
    genres: ['Action', 'Biography'],
    description: 'The untold story of the 1964 underground racing circuit that redefined automotive engineering.',
    youtubeTrailerId: 'M7lc1UVf-VE',
    avgRating: 4.6,
  },
  {
    id: '5',
    title: 'Stardust Memories',
    year: 2021,
    director: 'Woody Allen',
    thumbnail: 'https://picsum.photos/seed/stars/600/900',
    backdrop: 'https://picsum.photos/seed/stars-bg/1920/1080',
    rating: 'PG',
    duration: '1h 35m',
    genres: ['Comedy', 'Drama'],
    description: 'A filmmaker reflects on his life and loves during a retrospective of his work at a seaside resort.',
    youtubeTrailerId: 'M7lc1UVf-VE',
    avgRating: 4.1,
  },
  {
    id: '6',
    title: 'The Last Horizon',
    year: 2025,
    director: 'Christopher Nolan',
    thumbnail: 'https://picsum.photos/seed/horizon/600/900',
    backdrop: 'https://picsum.photos/seed/horizon-bg/1920/1080',
    rating: 'PG-13',
    duration: '2h 45m',
    genres: ['Sci-Fi', 'Adventure'],
    description: 'A team of explorers travel through a newly discovered wormhole to ensure humanity\'s survival.',
    youtubeTrailerId: 'M7lc1UVf-VE',
    avgRating: 4.9,
  },
];

export function getFilmById(id: string): Film | undefined {
  return FILMS.find((f) => f.id === id);
}

/**
 * Banner principal (home): orden de IDs tal como los define el equipo / CMS.
 * Solo estos títulos rotan en el hero; deben existir en {@link FILMS}.
 */
export const PRINCIPAL_BANNER_FILM_IDS: string[] = ['1', '2', '4'];

export function getPrincipalBannerFilms(): Film[] {
  return PRINCIPAL_BANNER_FILM_IDS.map((id) => getFilmById(id)).filter(
    (f): f is Film => f != null,
  );
}

export const FILM_IDS = FILMS.map((f) => f.id);

export const COLLECTIONS: Collection[] = [
  {
    id: 'c1',
    title: 'Neo-Noir Essentials',
    description: 'Shadows, rain-slicked streets, and moral ambiguity.',
    image: 'https://picsum.photos/seed/noir-coll/800/450',
    filmCount: 12
  },
  {
    id: 'c2',
    title: 'French New Wave',
    description: 'The revolution that changed cinema forever.',
    image: 'https://picsum.photos/seed/french-coll/800/450',
    filmCount: 8
  },
  {
    id: 'c3',
    title: 'Modern Masterpieces',
    description: 'The best of the 21st century, curated by our editors.',
    image: 'https://picsum.photos/seed/modern-coll/800/450',
    filmCount: 24
  }
];

export const EDITORIALS: Editorial[] = [
  {
    id: 'e1',
    title: 'The Architecture of Silence',
    subtitle: 'How Sofia Coppola uses space to define loneliness.',
    author: 'Julian Barnes',
    date: 'Oct 12, 2024',
    image: 'https://picsum.photos/seed/editorial1/1200/600',
    category: 'Analysis'
  },
  {
    id: 'e2',
    title: 'Rediscovering the 70s',
    subtitle: 'Why the era of gritty realism is making a comeback.',
    author: 'Sarah Jenkins',
    date: 'Oct 10, 2024',
    image: 'https://picsum.photos/seed/editorial2/1200/600',
    category: 'History'
  }
];

export function getEditorialById(id: string): Editorial | undefined {
  return EDITORIALS.find((e) => e.id === id);
}

export const EDITORIAL_IDS = EDITORIALS.map((e) => e.id);
