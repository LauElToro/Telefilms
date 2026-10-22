import { regionForCountry, type CountryCode } from '@/lib/countries';

export function publicScheduleWhere(now = new Date()) {
  return {
    published: true,
    AND: [
      { OR: [{ publishFrom: null }, { publishFrom: { lte: now } }] },
      { OR: [{ publishTo: null }, { publishTo: { gte: now } }] },
    ],
  };
}

export function publicRegionWhere(country: string, now = new Date()) {
  const schedule = publicScheduleWhere(now);
  return {
    ...schedule,
    AND: [...schedule.AND, { OR: [{ country: null }, { country }] }],
    region: regionForCountry(country),
  };
}

export function pickOverride<T extends Record<string, unknown>>(
  base: T,
  override: Partial<T> | null | undefined,
  keys: (keyof T)[],
): T {
  if (!override) return base;
  const next = { ...base };
  for (const key of keys) {
    const value = override[key];
    if (value !== undefined && value !== null && value !== '') {
      next[key] = value as T[typeof key];
    }
  }
  return next;
}

export function isHidden(override?: { hidden?: boolean } | null): boolean {
  return Boolean(override?.hidden);
}

export function adminRegionFilter(
  region: 'LATAM' | 'EU' | null,
): { region?: string } {
  return region ? { region } : {};
}

export type CountryContext = CountryCode | string;
