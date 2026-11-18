import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminApiGuard';
import { metaCountriesFor } from '@/lib/meta/access';
import { MetaGraphError } from '@/lib/meta/graph';
import {
  assertMetaCountry,
  createCountryCatalog,
  deleteCountryCatalog,
  disconnectMeta,
  exportCountryCatalog,
  importCountryCatalog,
  readMetaView,
  renameCountryCatalog,
  saveMetaAssets,
} from '@/lib/meta/service';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

function fail(error: unknown) {
  const message = error instanceof Error ? error.message : 'No se pudo completar la acción.';
  const status = error instanceof MetaGraphError ? 400 : 500;
  return NextResponse.json({ error: message }, { status });
}

async function countryFrom(user: Parameters<typeof assertMetaCountry>[0], raw: string) {
  if (raw) return assertMetaCountry(user, raw);
  const first = metaCountriesFor(user)[0];
  if (!first) throw new MetaGraphError('No tenés un país para conectar.');
  return first;
}

export async function GET(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret);
  if (auth.denied) return auth.denied;
  try {
    const country = await countryFrom(auth.user, req.nextUrl.searchParams.get('country') ?? '');
    const preview = req.nextUrl.searchParams.get('businessId') ?? '';
    return NextResponse.json(await readMetaView(auth.user, country, preview));
  } catch (error) {
    return fail(error);
  }
}

export async function POST(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret);
  if (auth.denied) return auth.denied;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const text = (key: string) => String(body[key] ?? '').trim();

  try {
    const country = await countryFrom(auth.user, text('country'));
    switch (text('action')) {
      case 'save':
        await saveMetaAssets(country, {
          businessId: text('businessId'),
          adAccountId: text('adAccountId'),
          pixelId: text('pixelId'),
          pageId: text('pageId'),
          catalogId: text('catalogId'),
        });
        return NextResponse.json(await readMetaView(auth.user, country, ''));
      case 'create_catalog':
        await createCountryCatalog(country, text('name'));
        return NextResponse.json(await readMetaView(auth.user, country, ''));
      case 'rename_catalog':
        await renameCountryCatalog(country, text('name'));
        return NextResponse.json(await readMetaView(auth.user, country, ''));
      case 'delete_catalog':
        await deleteCountryCatalog(country, text('confirmName'));
        return NextResponse.json(await readMetaView(auth.user, country, ''));
      case 'export':
        return NextResponse.json({
          report: await exportCountryCatalog(country, req),
          ...(await readMetaView(auth.user, country, '')),
        });
      case 'import':
        return NextResponse.json({
          report: await importCountryCatalog(country),
          ...(await readMetaView(auth.user, country, '')),
        });
      case 'disconnect':
        await disconnectMeta(country);
        return NextResponse.json(await readMetaView(auth.user, country, ''));
      default:
        return NextResponse.json({ error: 'Acción desconocida.' }, { status: 400 });
    }
  } catch (error) {
    return fail(error);
  }
}
