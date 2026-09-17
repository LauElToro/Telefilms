import { revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { assertAdminApi } from '@/lib/adminApiGuard';
import { sanitizeLegalForSave } from '@/lib/legalHtml';
import { CMS_SITE_SETTINGS_CACHE_TAG } from '@/lib/cms/siteSettings';
import { getPrisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const denied = await assertAdminApi(secret);
  if (denied) return denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  try {
    const row = await prisma.siteSettings.upsert({
      where: { id: 1 },
      create: { id: 1 },
      update: {},
    });
    return NextResponse.json({ item: row });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'db_error';
    const status =
      typeof msg === 'string' && (msg.includes('P6001') || msg.includes('P2021')) ? 503 : 500;
    return NextResponse.json({ error: 'db_error', detail: msg }, { status });
  }
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const denied = await assertAdminApi(secret);
  if (denied) return denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const contactEmail =
    body.contactEmail != null ? String(body.contactEmail).trim() : undefined;
  const contactPhone =
    body.contactPhone != null ? String(body.contactPhone).trim() : undefined;
  const contactAddress =
    body.contactAddress != null ? String(body.contactAddress).trim() : undefined;
  const aboutBody = body.aboutBody != null ? String(body.aboutBody) : undefined;
  const socialJson =
    body.social && typeof body.social === 'object'
      ? JSON.stringify(body.social)
      : undefined;
  const termsOfUseText =
    body.termsOfUseText != null ? sanitizeLegalForSave(String(body.termsOfUseText)) : undefined;
  const termsOfUseTextEn =
    body.termsOfUseTextEn != null ? sanitizeLegalForSave(String(body.termsOfUseTextEn)) : undefined;
  const privacyPolicyText =
    body.privacyPolicyText != null ? sanitizeLegalForSave(String(body.privacyPolicyText)) : undefined;
  const privacyPolicyTextEn =
    body.privacyPolicyTextEn != null ? sanitizeLegalForSave(String(body.privacyPolicyTextEn)) : undefined;

  try {
    const row = await prisma.siteSettings.upsert({
      where: { id: 1 },
      create: {
        id: 1,
        contactEmail: contactEmail ?? 'info@diamondfilms.com',
        contactPhone: contactPhone ?? '',
        contactAddress: contactAddress ?? '',
        aboutBody: aboutBody ?? '',
        termsOfUseText: termsOfUseText ?? '',
        termsOfUseTextEn: termsOfUseTextEn ?? '',
        privacyPolicyText: privacyPolicyText ?? '',
        privacyPolicyTextEn: privacyPolicyTextEn ?? '',
        socialJson: socialJson ?? '{}',
      },
      update: {
        ...(contactEmail !== undefined ? { contactEmail } : {}),
        ...(contactPhone !== undefined ? { contactPhone } : {}),
        ...(contactAddress !== undefined ? { contactAddress } : {}),
        ...(aboutBody !== undefined ? { aboutBody } : {}),
        ...(termsOfUseText !== undefined ? { termsOfUseText } : {}),
        ...(termsOfUseTextEn !== undefined ? { termsOfUseTextEn } : {}),
        ...(privacyPolicyText !== undefined ? { privacyPolicyText } : {}),
        ...(privacyPolicyTextEn !== undefined ? { privacyPolicyTextEn } : {}),
        ...(socialJson !== undefined ? { socialJson } : {}),
      },
    });
    revalidateTag(CMS_SITE_SETTINGS_CACHE_TAG);
    return NextResponse.json({ item: row });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'update_failed';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
