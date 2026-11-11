import { NextResponse } from 'next/server';
import { assertAdminApi } from '@/lib/adminApiGuard';
import {
  collectFilmIdsFromPaths,
  formatAnalyticsPathLabel,
  isBrowsePath,
  parseBrowseParamsFromPath,
} from '@/lib/analytics/dashboardPaths';
import { getPrisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

type TopPathRow = { path: string; count: number; title: string; detail: string };
type NamedCount = { name: string; count: number };
type CampaignRow = { source: string; medium: string | null; campaign: string | null; visits: number; leads: number };

const HEATMAP_GRID = 28;
const PV_SAMPLE = 12000;
const CLICK_SAMPLE = 12000;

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
      topPaths: [] as TopPathRow[],
      topBrowseQueries: [] as NamedCount[],
      topBrowseGenres: [] as NamedCount[],
      topCampaigns: [] as CampaignRow[],
      heatmapGrid: null as number[][] | null,
      heatmapMax: 1,
      heatmapPath: null as string | null,
      heatmapPathLabel: null as string | null,
      heatmapPathClicks: 0,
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

  const topPathsRaw = grouped.map((g) => ({
    path: g.path,
    count: g._count.id,
  }));

  const pvSample = await prisma.pageView.findMany({
    where: { createdAt: { gte: since } },
    select: { path: true },
    orderBy: { createdAt: 'desc' },
    take: PV_SAMPLE,
  });

  const queryCounts = new Map<string, number>();
  const genreCounts = new Map<string, number>();
  for (const { path } of pvSample) {
    if (!isBrowsePath(path)) continue;
    const { q, genres } = parseBrowseParamsFromPath(path);
    if (q) queryCounts.set(q, (queryCounts.get(q) ?? 0) + 1);
    for (const g of genres) {
      genreCounts.set(g, (genreCounts.get(g) ?? 0) + 1);
    }
  }

  const [utmGroups, utmLeads] = await Promise.all([
    prisma.pageView.groupBy({
      by: ['utmSource', 'utmMedium', 'utmCampaign'],
      where: { createdAt: { gte: since }, utmSource: { not: null } },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 20,
    }),
    prisma.newsletterLead.groupBy({
      by: ['utmSource', 'utmMedium', 'utmCampaign'],
      where: { createdAt: { gte: since }, utmSource: { not: null } },
      _count: { id: true },
    }),
  ]);
  const utmKey = (r: { utmSource: string | null; utmMedium: string | null; utmCampaign: string | null }) =>
    [r.utmSource, r.utmMedium ?? '', r.utmCampaign ?? ''].join('\u0000');
  const leadsByUtm = new Map(utmLeads.map((r) => [utmKey(r), r._count.id]));
  const topCampaigns: CampaignRow[] = utmGroups.map((r) => ({
    source: r.utmSource ?? '',
    medium: r.utmMedium,
    campaign: r.utmCampaign,
    visits: r._count.id,
    leads: leadsByUtm.get(utmKey(r)) ?? 0,
  }));

  const toSortedList = (m: Map<string, number>, take: number): NamedCount[] =>
    [...m.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, take);

  const topBrowseQueries = toSortedList(queryCounts, 20);
  const topBrowseGenres = toSortedList(genreCounts, 20);

  const clickGroups = await prisma.heatmapClick.groupBy({
    by: ['path'],
    where: { createdAt: { gte: since } },
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
    take: 1,
  });

  const heatmapPath = clickGroups[0]?.path ?? null;
  const heatmapPathClicks = clickGroups[0]?._count.id ?? 0;

  const pathsForTitles = [...new Set([...topPathsRaw.map((p) => p.path), ...(heatmapPath ? [heatmapPath] : [])])];
  const filmIds = collectFilmIdsFromPaths(pathsForTitles);
  const filmTitleById = new Map<string, string>();
  if (filmIds.length > 0) {
    const films = await prisma.film.findMany({
      where: { id: { in: filmIds } },
      select: { id: true, title: true },
    });
    for (const f of films) filmTitleById.set(f.id, f.title);
  }

  const topPaths: TopPathRow[] = topPathsRaw.map((r) => {
    const { title, detail } = formatAnalyticsPathLabel(r.path, filmTitleById);
    return { path: r.path, count: r.count, title, detail };
  });

  let heatmapGrid: number[][] | null = null;
  let heatmapMax = 1;

  if (heatmapPath && heatmapPathClicks > 0) {
    const clicks = await prisma.heatmapClick.findMany({
      where: { createdAt: { gte: since }, path: heatmapPath },
      take: CLICK_SAMPLE,
      select: { normX: true, normY: true },
    });

    const g = HEATMAP_GRID;
    heatmapGrid = Array.from({ length: g }, () => Array.from({ length: g }, () => 0));
    for (const c of clicks) {
      const gx = Math.min(g - 1, Math.floor(c.normX * g));
      const gy = Math.min(g - 1, Math.floor(c.normY * g));
      heatmapGrid[gy][gx] += 1;
    }
    heatmapMax = Math.max(1, ...heatmapGrid.flat());
  }

  const heatmapPathLabel = heatmapPath
    ? formatAnalyticsPathLabel(heatmapPath, filmTitleById).title
    : null;

  return NextResponse.json({
    ok: true,
    db: true,
    pageViews7d,
    topPaths,
    topBrowseQueries,
    topBrowseGenres,
    topCampaigns,
    heatmapGrid,
    heatmapMax,
    heatmapPath,
    heatmapPathLabel,
    heatmapPathClicks,
  });
}
