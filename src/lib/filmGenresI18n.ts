/**
 * Géneros se guardan una sola vez (español en `genresJson`). En `/en` se muestran traducidos.
 */

function genreKey(s: string): string {
  return s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .trim();
}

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

export function translateFilmGenreToEnglish(label: string): string {
  const k = genreKey(label);
  if (!k) return label;
  return ES_TO_EN_LABEL[k] ?? label;
}

export function translateFilmGenresToEnglish(genres: string[]): string[] {
  return genres.map((g) => translateFilmGenreToEnglish(g.trim())).filter(Boolean);
}
