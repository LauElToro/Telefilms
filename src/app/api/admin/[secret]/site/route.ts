import { NextRequest, NextResponse } from 'next/server';
import { assertAdminApi } from '@/lib/adminApiGuard';
import { getPrisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

function isHeading(line: string) {
  if (!line) return false;
  if (line.startsWith('- ') || line.startsWith('●')) return false;
  if (line.length > 80) return false;
  if (/[.:;]$/.test(line)) return false;
  if (line.split(' ').length < 2) return false;
  return true;
}

function normalizeLegalText(raw: string): string {
  const text = raw
    .replace(/\r\n/g, '\n')
    .replace(/\u2022/g, '●')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (!text) return '';

  const lines = text.split('\n').map((l) => l.trim());
  const out: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const prev = out[out.length - 1] ?? '';
    const prevIsBlank = prev === '';
    const isBlank = line === '';
    const isBullet = line.startsWith('- ') || line.startsWith('●');
    const heading = isHeading(line);

    if (isBlank) {
      if (!prevIsBlank) out.push('');
      continue;
    }

    if (heading) {
      if (!prevIsBlank) out.push('');
      out.push(line);
      out.push('');
      continue;
    }

    if (isBullet) {
      if (!prevIsBlank && prev !== '' && !prev.startsWith('- ') && !prev.startsWith('●')) {
        // asegurar separación visual antes de listas si venimos de párrafo
        out.push('');
      }
      out.push(line);
      continue;
    }

    // Párrafos: si venimos de otra línea de párrafo, “deshardwrapear”
    const prevIsParagraph =
      prev !== '' && !prev.startsWith('- ') && !prev.startsWith('●');
    if (prevIsParagraph) {
      out[out.length - 1] = `${prev} ${line}`.replace(/\s+/g, ' ').trim();
    } else {
      out.push(line);
    }
  }

  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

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
    body.contactEmail != null ? String(body.contactEmail).trim() : undefined;
  const contactAddress =
    body.contactAddress != null ? String(body.contactAddress).trim() : undefined;
  const termsOfUseText =
    body.termsOfUseText != null ? normalizeLegalText(String(body.termsOfUseText)) : undefined;
  const termsOfUseTextEn =
    body.termsOfUseTextEn != null ? normalizeLegalText(String(body.termsOfUseTextEn)) : undefined;
  const privacyPolicyText =
    body.privacyPolicyText != null
      ? normalizeLegalText(String(body.privacyPolicyText))
      : undefined;
  const privacyPolicyTextEn =
    body.privacyPolicyTextEn != null
      ? normalizeLegalText(String(body.privacyPolicyTextEn))
      : undefined;

  try {
    const row = await prisma.siteSettings.upsert({
      where: { id: 1 },
      create: {
        id: 1,
        contactEmail: contactEmail ?? 'info@telefilmsgroup.com',
        contactAddress: contactAddress ?? '',
        termsOfUseText: termsOfUseText ?? '',
        termsOfUseTextEn: termsOfUseTextEn ?? '',
        privacyPolicyText: privacyPolicyText ?? '',
        privacyPolicyTextEn: privacyPolicyTextEn ?? '',
        socialJson: '{}',
      },
      update: {
        ...(contactEmail !== undefined ? { contactEmail } : {}),
        ...(contactAddress !== undefined ? { contactAddress } : {}),
        ...(termsOfUseText !== undefined ? { termsOfUseText } : {}),
        ...(termsOfUseTextEn !== undefined ? { termsOfUseTextEn } : {}),
        ...(privacyPolicyText !== undefined ? { privacyPolicyText } : {}),
        ...(privacyPolicyTextEn !== undefined ? { privacyPolicyTextEn } : {}),
        socialJson: '{}',
      },
    });
    return NextResponse.json({ item: row });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'update_failed';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
