import { revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminApiGuard';
import { editableSiteSettingsKeys } from '@/lib/adminAuth';
import { sanitizeLegalForSave } from '@/lib/legalHtml';
import { CMS_SITE_SETTINGS_CACHE_TAG } from '@/lib/cms/siteSettings';
import { regionForCountry, SETTINGS_REGIONAL_EU, SETTINGS_REGIONAL_LATAM } from '@/lib/countries';
import { getPrisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

const EMPTY = {
  aboutBody: '',
  aboutVideoUrl: '',
  termsOfUseText: '',
  termsOfUseTextEn: '',
  privacyPolicyText: '',
  privacyPolicyTextEn: '',
  socialJson: '{}',
};

function regionalKeyFor(key: string): string | null {
  if (key.startsWith('_')) return null;
  return regionForCountry(key) === 'EU' ? SETTINGS_REGIONAL_EU : SETTINGS_REGIONAL_LATAM;
}

export async function GET(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret, 'site');
  if (auth.denied) return auth.denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  const keys = editableSiteSettingsKeys(auth.user);
  if (!keys.length) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const key = req.nextUrl.searchParams.get('key') ?? keys[0]!;
  if (!keys.includes(key)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const regionalKey = regionalKeyFor(key);
  const [row, regional, socialRows] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { country: key } }),
    regionalKey ? prisma.siteSettings.findUnique({ where: { country: regionalKey } }) : null,
    prisma.siteSettings.findMany({
      where: { country: { in: keys } },
      select: { country: true, socialJson: true },
    }),
  ]);

  return NextResponse.json({
    item: row ?? { ...EMPTY, country: key },
    inherited: regional,
    key,
    keys,
    socialByKey: Object.fromEntries(socialRows.map((r) => [r.country, r.socialJson])),
  });
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret, 'site');
  if (auth.denied) return auth.denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const key = String(body.key ?? '').trim();
  if (!key || !editableSiteSettingsKeys(auth.user).includes(key)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const legal = (v: unknown) => (v != null ? sanitizeLegalForSave(String(v)) : undefined);
  const social =
    body.social && typeof body.social === 'object'
      ? Object.fromEntries(
          Object.entries(body.social as Record<string, unknown>)
            .map(([k, v]) => [k, String(v ?? '').trim()])
            .filter(([, v]) => v),
        )
      : undefined;

  const fields = {
    aboutBody: body.aboutBody != null ? String(body.aboutBody) : undefined,
    aboutVideoUrl: body.aboutVideoUrl != null ? String(body.aboutVideoUrl).trim() : undefined,
    termsOfUseText: legal(body.termsOfUseText),
    termsOfUseTextEn: legal(body.termsOfUseTextEn),
    privacyPolicyText: legal(body.privacyPolicyText),
    privacyPolicyTextEn: legal(body.privacyPolicyTextEn),
    socialJson: social ? JSON.stringify(social) : undefined,
  };
  const update = Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined));

  try {
    const existing = await prisma.siteSettings.findUnique({ where: { country: key } });
    let row;
    if (existing) {
      row = await prisma.siteSettings.update({ where: { country: key }, data: update });
    } else {
      // El autoincrement quedó desfasado por los ids explícitos de la migración.
      const max = await prisma.siteSettings.aggregate({ _max: { id: true } });
      row = await prisma.siteSettings.create({
        data: { ...EMPTY, ...update, id: (max._max.id ?? 0) + 1, country: key },
      });
    }
    revalidateTag(CMS_SITE_SETTINGS_CACHE_TAG);
    return NextResponse.json({ item: row });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'update_failed';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
