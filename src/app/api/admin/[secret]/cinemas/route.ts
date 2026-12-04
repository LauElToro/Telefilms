import { revalidatePath, revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminApiGuard';
import { countryChoicesForUser } from '@/lib/adminAuth';
import { normalizeTicketUrl } from '@/lib/tickets';
import { CMS_CINEMAS_CACHE_TAG, readCountryCinemas, resetCountryCinemas, saveCountryCinemas } from '@/lib/cms/cinemas';
import { purgeCloudflareUrls } from '@/lib/cloudflarePurge';
import { countryLabel, isCountryCode, type CountryCode } from '@/lib/countries';
import { getPrisma } from '@/lib/prisma';
import { getSiteUrl } from '@/lib/site';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

function countriesFor(user: Parameters<typeof countryChoicesForUser>[0]) {
  return countryChoicesForUser(user).map((code) => ({ code, label: countryLabel(code) }));
}

function pickCountry(
  user: Parameters<typeof countryChoicesForUser>[0],
  raw: string,
): { country: CountryCode } | { error: NextResponse } {
  const choices = countryChoicesForUser(user);
  const code = (raw.trim().toUpperCase() || choices[0] || '') as string;
  if (!isCountryCode(code) || !choices.includes(code)) {
    return { error: NextResponse.json({ error: 'forbidden' }, { status: 403 }) };
  }
  return { country: code };
}

async function publish(country: CountryCode) {
  revalidateTag(CMS_CINEMAS_CACHE_TAG);
  revalidatePath(`/${country}`, 'layout');
  const prisma = getPrisma();
  const base = getSiteUrl();
  const urls = [`${base}/${country}`, `${base}/${country}/browse`];
  if (prisma) {
    const films = await prisma.film.findMany({ select: { id: true } });
    for (const film of films) urls.push(`${base}/${country}/film/${film.id}`);
  }
  await purgeCloudflareUrls(urls);
}

function fail(error: unknown) {
  const message = error instanceof Error ? error.message : 'update_failed';
  if (message === 'database_unconfigured') {
    return NextResponse.json({ error: 'Sin base de datos.' }, { status: 503 });
  }
  if (message === 'cinemas_table_missing') {
    return NextResponse.json(
      { error: 'Falta la tabla de cines. Ejecutá npx prisma db push y volvé a guardar.' },
      { status: 503 },
    );
  }
  return NextResponse.json({ error: message }, { status: 400 });
}

export async function GET(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret);
  if (auth.denied) return auth.denied;

  const picked = pickCountry(auth.user, req.nextUrl.searchParams.get('country') ?? '');
  if ('error' in picked) return picked.error;

  try {
    const state = await readCountryCinemas(picked.country);
    return NextResponse.json({ ...state, countries: countriesFor(auth.user) });
  } catch (error) {
    return fail(error);
  }
}

export async function PUT(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret);
  if (auth.denied) return auth.denied;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const picked = pickCountry(auth.user, String(body.country ?? ''));
  if ('error' in picked) return picked.error;

  if (!Array.isArray(body.cinemas)) return NextResponse.json({ error: 'invalid_cinemas' }, { status: 400 });
  const cinemas: { name: string; url: string }[] = [];
  for (const row of body.cinemas) {
    if (!row || typeof row !== 'object') continue;
    const o = row as Record<string, unknown>;
    const name = String(o.name ?? '').trim().slice(0, 80);
    const urlRaw = String(o.url ?? '').trim();
    if (!name && !urlRaw) continue;
    const url = normalizeTicketUrl(urlRaw);
    if (!name || !url) {
      return NextResponse.json({ error: 'Cada cine necesita nombre y un link válido.' }, { status: 400 });
    }
    cinemas.push({ name, url });
    if (cinemas.length > 24) {
      return NextResponse.json({ error: 'Hay demasiados cines. El máximo es 24.' }, { status: 400 });
    }
  }

  try {
    await saveCountryCinemas(picked.country, cinemas);
    await publish(picked.country);
    const state = await readCountryCinemas(picked.country);
    return NextResponse.json({ ...state, countries: countriesFor(auth.user) });
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret);
  if (auth.denied) return auth.denied;

  const picked = pickCountry(auth.user, req.nextUrl.searchParams.get('country') ?? '');
  if ('error' in picked) return picked.error;

  try {
    await resetCountryCinemas(picked.country);
    await publish(picked.country);
    const state = await readCountryCinemas(picked.country);
    return NextResponse.json({ ...state, countries: countriesFor(auth.user) });
  } catch (error) {
    return fail(error);
  }
}
