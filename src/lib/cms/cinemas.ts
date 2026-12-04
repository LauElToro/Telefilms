import { unstable_cache } from 'next/cache';
import { defaultCinemas, parseCinemaLinks, type CinemaLink } from '@/lib/cinemas';
import { isCountryCode, type CountryCode } from '@/lib/countries';
import { getPrisma } from '@/lib/prisma';

export const CMS_CINEMAS_CACHE_TAG = 'cms-cinemas';

export type CountryCinemaState = {
  country: CountryCode;
  cinemas: CinemaLink[];
  defaults: CinemaLink[];
  customized: boolean;
};

function isMissingTable(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const code = 'code' in error ? String((error as { code: unknown }).code) : '';
  if (code === 'P2021' || code === 'P2022') return true;
  const msg = error instanceof Error ? error.message : '';
  return /CountryCinema|country_cinema|does not exist/i.test(msg);
}

export async function readCountryCinemas(country: CountryCode): Promise<CountryCinemaState> {
  const defaults = defaultCinemas(country);
  const prisma = getPrisma();
  if (!prisma) return { country, cinemas: defaults, defaults, customized: false };
  try {
    const row = await prisma.countryCinema.findUnique({ where: { country } });
    if (!row) return { country, cinemas: defaults, defaults, customized: false };
    return {
      country,
      cinemas: parseCinemaLinks(row.cinemasJson) ?? [],
      defaults,
      customized: true,
    };
  } catch (error) {
    if (isMissingTable(error)) return { country, cinemas: defaults, defaults, customized: false };
    throw error;
  }
}

async function cinemasForCountryUncached(country: string): Promise<CinemaLink[]> {
  if (!isCountryCode(country)) return [];
  const state = await readCountryCinemas(country);
  return state.cinemas;
}

/** Lista que ve el sitio público para ese país. */
export async function cinemasForCountry(country: string): Promise<CinemaLink[]> {
  if (!isCountryCode(country)) return [];
  if (!getPrisma()) return defaultCinemas(country);
  const cached = unstable_cache(
    () => cinemasForCountryUncached(country),
    ['cms-cinemas-v1', country],
    { revalidate: 300, tags: [CMS_CINEMAS_CACHE_TAG] },
  );
  return cached();
}

export async function saveCountryCinemas(country: CountryCode, cinemas: CinemaLink[]): Promise<void> {
  const prisma = getPrisma();
  if (!prisma) throw new Error('database_unconfigured');
  const cinemasJson = JSON.stringify(cinemas);
  try {
    await prisma.countryCinema.upsert({
      where: { country },
      create: { country, cinemasJson },
      update: { cinemasJson },
    });
  } catch (error) {
    if (isMissingTable(error)) throw new Error('cinemas_table_missing');
    throw error;
  }
}

export async function resetCountryCinemas(country: CountryCode): Promise<void> {
  const prisma = getPrisma();
  if (!prisma) throw new Error('database_unconfigured');
  try {
    await prisma.countryCinema.deleteMany({ where: { country } });
  } catch (error) {
    if (isMissingTable(error)) throw new Error('cinemas_table_missing');
    throw error;
  }
}
