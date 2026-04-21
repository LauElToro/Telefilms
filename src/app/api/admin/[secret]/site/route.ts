import { NextRequest, NextResponse } from 'next/server';
import { assertAdminApi } from '@/lib/adminApiGuard';
import { getPrisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const denied = await assertAdminApi(secret);
  if (denied) return denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  const row = await prisma.siteSettings.upsert({
    where: { id: 1 },
    create: { id: 1 },
    update: {},
  });
  return NextResponse.json({ item: row });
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
    body.contactEmail != null
      ? String(body.contactEmail).trim()
      : undefined;
  let socialJson: string | undefined;
  if (body.social != null && typeof body.social === 'object' && body.social !== null) {
    socialJson = JSON.stringify(body.social);
  }

  try {
    const row = await prisma.siteSettings.upsert({
      where: { id: 1 },
      create: {
        id: 1,
        contactEmail: contactEmail ?? 'contacto@telefilms.com',
        socialJson: socialJson ?? '{}',
      },
      update: {
        ...(contactEmail !== undefined ? { contactEmail } : {}),
        ...(socialJson !== undefined ? { socialJson } : {}),
      },
    });
    return NextResponse.json({ item: row });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'update_failed';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
