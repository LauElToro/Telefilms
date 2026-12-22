/**
 * Géneros se guardan una sola vez (español en `genresJson`). En `/en` se muestran traducidos.
 */

function genreKey(s: string): string {
  return s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[-_/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .trim();
}

const GENRE_ALIASES: Record<string, string> = {
  thriler: 'Thriller',
  aventuras: 'Aventura',
  'ciencia ficcion': 'Ciencia ficción',
};

/** Etiqueta ES (normalizada) → etiqueta EN para la UI en inglés. */
const ES_TO_EN_LABEL: Record<string, string> = {
  accion: 'Action',
  animacion: 'Animation',
  aventura: 'Adventure',
  biografia: 'Biography',
  'ciencia ficcion': 'Science fiction',
  comedia: 'Comedy',
  crimen: 'Crime',
  documental: 'Documentary',
  drama: 'Drama',
  emocion: 'Drama',
  fantasia: 'Fantasy',
  historico: 'Historical',
  musical: 'Musical',
  romance: 'Romance',
  suspense: 'Suspense',
  terror: 'Horror',
  thriller: 'Thriller',
  western: 'Western',
  general: 'General',
};

/** Misma clave, con tildes. Los géneros viejos se guardaron sin acento («Biografia»). */
const ES_DISPLAY: Record<string, string> = {
  accion: 'Acción',
  animacion: 'Animación',
  aventura: 'Aventura',
  biografia: 'Biografía',
  'ciencia ficcion': 'Ciencia ficción',
  comedia: 'Comedia',
  crimen: 'Crimen',
  documental: 'Documental',
  drama: 'Drama',
  emocion: 'Emoción',
  fantasia: 'Fantasía',
  historico: 'Histórico',
  musical: 'Musical',
  romance: 'Romance',
  suspense: 'Suspense',
  terror: 'Terror',
  thriller: 'Thriller',
  western: 'Western',
  general: 'General',
};

function canonicalGenreLabel(label: string): string {
  const trimmed = label.trim();
  if (!trimmed) return '';
  const k = genreKey(trimmed);
  return GENRE_ALIASES[k] ?? ES_DISPLAY[k] ?? trimmed;
}

/** Parte «Thriller. Drama» y unifica typos como Thriler o Ciencia-Ficción. */
export function normalizeFilmGenres(genres: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of genres) {
    const parts = String(raw)
      .split(/[.|/,;]+/)
      .map((part) => canonicalGenreLabel(part))
      .filter(Boolean);
    for (const genre of parts) {
      const key = genreKey(genre);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push(genre);
    }
  }
  return out;
}

export function displayFilmGenre(label: string): string {
  const canonical = canonicalGenreLabel(label);
  const k = genreKey(canonical);
  if (!k) return label.trim();
  return ES_DISPLAY[k] ?? canonical;
}

export function translateFilmGenreToEnglish(label: string): string {
  const k = genreKey(canonicalGenreLabel(label));
  if (!k) return label;
  return ES_TO_EN_LABEL[k] ?? label;
}

export function translateFilmGenresToEnglish(genres: string[]): string[] {
  return normalizeFilmGenres(genres).map((g) => translateFilmGenreToEnglish(g)).filter(Boolean);
}
