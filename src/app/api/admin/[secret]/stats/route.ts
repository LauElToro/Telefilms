import { NextResponse } from 'next/server';
import { assertAdminApi } from '@/lib/adminApiGuard';
import { getPrisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { secret } = await ctx.params;
  const denied = await assertAdminApi(secret);
  if (denied) return denied;

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({
      ok: true,
      db: false,
      pageViews7d: 0,
      topPaths: [] as { path: string; count: number }[],
      heatmapGrid: null as number[][] | null,
    });
  }

  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const pageViews7d = await prisma.pageView.count({
    where: { createdAt: { gte: since } },
  });

  const grouped = await prisma.pageView.groupBy({
    by: ['path'],
    where: { createdAt: { gte: since } },
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
    take: 25,
  });

  const topPaths = grouped.map((g) => ({
    path: g.path,
    count: g._count.id,
  }));

  const clicks = await prisma.heatmapClick.findMany({
    where: { createdAt: { gte: since } },
    take: 8000,
    select: { normX: true, normY: true },
  });

  const gridSize = 24;
  const heatmapGrid: number[][] = Array.from({ length: gridSize }, () =>
    Array.from({ length: gridSize }, () => 0),
  );
  for (const c of clicks) {
    const gx = Math.min(gridSize - 1, Math.floor(c.normX * gridSize));
    const gy = Math.min(gridSize - 1, Math.floor(c.normY * gridSize));
    heatmapGrid[gy][gx] += 1;
  }

  const max = Math.max(1, ...heatmapGrid.flat());

  return NextResponse.json({
    ok: true,
    db: true,
    pageViews7d,
    topPaths,
    heatmapGrid,
    heatmapMax: max,
  });
}
