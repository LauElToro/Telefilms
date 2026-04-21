export interface Film {
  id: string;
  title: string;
  /** Chapo / línea secundaria (CMS). */
  subtitle?: string;
  year: number;
  director: string;
  thumbnail: string;
  backdrop: string;
  rating: string;
  duration: string;
  genres: string[];
  description: string;
  /** Id de YouTube para embed (legacy/CMS); si hay `videoUrl` con enlace de YouTube, basta con ese. */
  youtubeTrailerId?: string;
  /** Vídeo propio (Blob/CDN) o **URL completa del tráiler** en YouTube (watch / youtu.be). */
  videoUrl?: string;
  /** Valoración media 0–5 para la ficha (demo). */
  avgRating?: number;
  /** Filas de la home donde aparece (`trending`, `newReleases`, …). Vacío = reparto automático. */
  homeSections?: string[];
  /** Nombres de reparto (texto plano), si viene del CMS o del catálogo doc. */
  cast?: string;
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
  /** Cuerpo largo (CMS). */
  body?: string;
  videoUrl?: string;
  youtubeId?: string;
}
