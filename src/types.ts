export interface Film {
  id: string;
  title: string;
  year: number;
  director: string;
  thumbnail: string;
  backdrop: string;
  rating: string;
  duration: string;
  genres: string[];
  description: string;
  /** Id del vídeo de YouTube para embed en la ficha (solo el id, ej. dQw4w9WgXcQ). */
  youtubeTrailerId?: string;
  /** Valoración media 0–5 para la ficha (demo). */
  avgRating?: number;
}

export interface Collection {
  id: string;
  title: string;
  description: string;
  image: string;
  filmCount: number;
}

export interface Editorial {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  date: string;
  image: string;
  category: string;
}
