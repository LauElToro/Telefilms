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
  /** Nombres de reparto (texto plano), si viene del CMS o del catálogo doc. */
  cast?: string;
  /** Reparto con foto cargada en el panel; la ficha solo muestra a estos actores. */
  castMembers?: { name: string; photo: string }[];
  gallery?: string[];
  /** Elegida para el bloque destacado del home (máximo 2). */
  featuredOnHome?: boolean;
  /** `YYYY-MM-DD`, ya con la fecha del país si la cambió. */
  releaseDate?: string;
  /** Cines donde comprar entradas en el país. */
  tickets?: { name: string; url: string }[];
}

/** Lo mínimo para listar y buscar en el catálogo, sin sinopsis/galería/entradas (que inflan el payload al cliente). */
export type CatalogFilm = Pick<
  Film,
  'id' | 'title' | 'subtitle' | 'year' | 'director' | 'thumbnail' | 'duration' | 'genres' | 'cast'
>;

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
  date: string;
  image: string;
  /** Si es http(s), la card y "Ver más" enlazan aquí en nueva pestaña. */
  externalUrl?: string;
  /** Legacy / mock; oculto en UI si viene vacío. */
  author?: string;
  /** URL de foto del autor; si falta, no se renderiza el avatar. */
  authorImage?: string;
  category?: string;
  /** Cuerpo largo (CMS legacy). */
  body?: string;
  videoUrl?: string;
  youtubeId?: string;
}
