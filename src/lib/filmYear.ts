/** Solo año (número entero) para metadatos y UI; evita decimales raros del input. */
export function formatFilmYear(year: number): string {
  const y = Math.trunc(Number(year));
  return Number.isFinite(y) ? String(y) : '';
}

/** Texto de metadato vacío o marcador de “sin dato” (duración, clasificación, etc.). */
export function hasDisplayableFilmMeta(value: string | undefined): boolean {
  const t = (value ?? '').trim();
  if (!t) return false;
  if (t === '—' || t === '-' || t === '–' || t === 'N/A' || t === 'n/a') return false;
  return true;
}
