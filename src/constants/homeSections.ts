/** Claves de filas en la home (`FilmRow`). Deben coincidir con `rowKey` en mensajes. */
export const HOME_SECTION_IDS = [
  'trending',
  'newReleases',
  'awardWinning',
  'becauseYouWatched',
] as const;

export type HomeSectionId = (typeof HOME_SECTION_IDS)[number];

/** Etiquetas para el panel admin (ES). */
export const HOME_SECTION_LABELS: Record<HomeSectionId, string> = {
  trending: 'Tendencia',
  newReleases: 'Novedades / estrenos',
  awardWinning: 'Premiadas / galardonadas',
  becauseYouWatched: 'Porque viste…',
};

export function isHomeSectionId(s: string): s is HomeSectionId {
  return (HOME_SECTION_IDS as readonly string[]).includes(s);
}
