import { NextRequest, NextResponse } from 'next/server';
import { getPrisma } from '@/lib/prisma';
import { utmFromBody } from '@/lib/utm';

export const runtime = 'nodejs';

/** Recogida pública de analíticas (página + clics para mapa de calor). Sin cookies de usuario. */
export async function POST(req: NextRequest) {
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const o = body as Record<string, unknown>;
  const type = o.type === 'click' ? 'click' : 'pageview';
  const path = typeof o.path === 'string' ? o.path.slice(0, 512) : '';
  if (!path.startsWith('/')) {
    return NextResponse.json({ error: 'bad_path' }, { status: 400 });
  }

  const locale = typeof o.locale === 'string' ? o.locale.slice(0, 8) : null;

  try {
    if (type === 'pageview') {
      const utm = utmFromBody(o.utm);
      await prisma.pageView.create({
        data: {
          path,
          locale,
          utmSource: utm?.source ?? null,
          utmMedium: utm?.medium ?? null,
          utmCampaign: utm?.campaign ?? null,
        },
      });
    } else {
      const normX = typeof o.normX === 'number' ? Math.min(1, Math.max(0, o.normX)) : null;
      const normY = typeof o.normY === 'number' ? Math.min(1, Math.max(0, o.normY)) : null;
      if (normX == null || normY == null) {
        return NextResponse.json({ error: 'bad_coords' }, { status: 400 });
      }
      const viewportW = typeof o.viewportW === 'number' ? Math.round(o.viewportW) : null;
      const viewportH = typeof o.viewportH === 'number' ? Math.round(o.viewportH) : null;
      await prisma.heatmapClick.create({
        data: {
          path,
          normX,
          normY,
          viewportW: viewportW ?? undefined,
          viewportH: viewportH ?? undefined,
        },
      });
    }
  } catch {
    return NextResponse.json({ error: 'store_failed' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
