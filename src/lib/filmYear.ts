/** Solo año (número entero) para metadatos y UI; evita decimales raros del input. */
export function formatFilmYear(year: number): string {
  const y = Math.trunc(Number(year));
  return Number.isFinite(y) ? String(y) : '';
}
