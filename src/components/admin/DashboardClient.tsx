'use client';

import { useEffect, useState } from 'react';
import { BarChart2, Eye, Map, Megaphone, MousePointer2, Search, Tags } from 'lucide-react';
import { Card, EmptyState, Notice, StatCard, ui } from '@/components/admin/ui';

type TopPathRow = { path: string; count: number; title: string; detail: string };
type NamedCount = { name: string; count: number };
type CampaignRow = { source: string; medium: string | null; campaign: string | null; visits: number; leads: number };

type Stats = {
  topCampaigns: CampaignRow[];
  db: boolean;
  pageViews7d: number;
  topPaths: TopPathRow[];
  topBrowseQueries: NamedCount[];
  topBrowseGenres: NamedCount[];
  heatmapGrid: number[][] | null;
  heatmapMax: number;
  heatmapPath: string | null;
  heatmapPathLabel: string | null;
  heatmapPathClicks: number;
};

const nf = new Intl.NumberFormat('es-AR');

function RankList({ rows, quote }: { rows: NamedCount[]; quote?: boolean }) {
  const top = rows[0]?.count || 1;
  return (
    <ul className="max-h-72 space-y-1.5 overflow-auto">
      {rows.map((r) => (
        <li key={r.name} className="relative overflow-hidden rounded-[10px] px-3 py-2">
          <span
            className="absolute inset-y-0 left-0 rounded-[10px] bg-adm-accent/10"
            style={{ width: `${Math.max(6, (r.count / top) * 100)}%` }}
            aria-hidden
          />
          <span className="relative flex items-center justify-between gap-3">
            <span className="min-w-0 truncate text-[13px] text-adm-fg">{quote ? `«${r.name}»` : r.name}</span>
            <span className="shrink-0 text-xs font-bold tabular-nums text-adm-muted">{nf.format(r.count)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Skeleton() {
  return (
    <div className="grid gap-5 lg:grid-cols-12" aria-busy="true" aria-label="Cargando estadísticas">
      <div className="h-28 animate-pulse rounded-[14px] bg-adm-card lg:col-span-4" />
      <div className="h-72 animate-pulse rounded-[18px] bg-adm-card lg:col-span-8" />
    </div>
  );
}

export default function DashboardClient({ secret }: { secret: string }) {
  const [data, setData] = useState<Stats | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/admin/${secret}/stats`, { credentials: 'include' });
        if (!res.ok) {
          if (res.status === 401) {
            window.location.href = `/admin/${secret}/login`;
            return;
          }
          throw new Error('stats');
        }
        const j = (await res.json()) as Stats;
        if (!cancelled) setData(j);
      } catch {
        if (!cancelled) setErr('No se pudieron cargar las estadísticas.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [secret]);

  if (err) return <Notice tone="danger" title={err} />;
  if (!data) return <Skeleton />;

  if (!data.db) {
    return (
      <Notice tone="warn" title="Sin base de datos">
        Configurá <code>DATABASE_URL</code> y ejecutá <code>npx prisma db push</code> para activar visitas y mapa de calor.
      </Notice>
    );
  }

  const max = data.heatmapMax || 1;
  const grid = data.heatmapGrid;
  const topCount = data.topPaths[0]?.count || 1;

  return (
    <div className="space-y-5">
      <div className="grid items-start gap-5 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-4">
          <StatCard label="Visitas · 7 días" value={nf.format(data.pageViews7d)} icon={Eye} tone="accent" hint="páginas vistas" />
          <StatCard
            label="Clics en la página más activa"
            value={nf.format(data.heatmapPathClicks)}
            icon={MousePointer2}
            hint={data.heatmapPathLabel ?? data.heatmapPath?.split('?')[0] ?? 'sin datos'}
          />
        </div>

        <Card title="Páginas más vistas" icon={BarChart2} className="lg:col-span-8" bodyClassName="px-3 pb-3 pt-3">
          {data.topPaths.length === 0 ? (
            <EmptyState title="Aún no hay datos" description="Cuando el sitio reciba visitas, aparecen acá." className="m-2" />
          ) : (
            <ul className="max-h-[min(24rem,55vh)] space-y-1 overflow-auto">
              {data.topPaths.map((r) => (
                <li key={r.path} className="relative overflow-hidden rounded-[12px] px-3 py-2.5 hover:bg-adm-raised/60">
                  <span
                    className="absolute bottom-0 left-3 h-[2px] rounded-full bg-adm-accent/50"
                    style={{ width: `calc(${(r.count / topCount) * 100}% - 24px)` }}
                    aria-hidden
                  />
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-semibold text-adm-fg">{r.title}</p>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-adm-subtle">{r.detail}</p>
                    </div>
                    <span className="shrink-0 text-[13px] font-extrabold tabular-nums text-adm-fg">{nf.format(r.count)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card title="Búsquedas en el catálogo" description="Lo que escribe la gente en el buscador." icon={Search}>
          {data.topBrowseQueries.length === 0 ? (
            <EmptyState title="Sin búsquedas" description="Nadie buscó en el catálogo en este período." />
          ) : (
            <RankList rows={data.topBrowseQueries} quote />
          )}
        </Card>
        <Card title="Géneros más filtrados" description="Filtros aplicados en el catálogo." icon={Tags}>
          {data.topBrowseGenres.length === 0 ? (
            <EmptyState title="Sin filtros" description="No se filtró por género en este período." />
          ) : (
            <RankList rows={data.topBrowseGenres} />
          )}
        </Card>
      </div>

      <Card
        title="Campañas (UTM)"
        description="Visitas que llegaron con utm_source en el link, en los últimos 7 días, y suscripciones al newsletter que trajeron."
        icon={Megaphone}
      >
        {(data.topCampaigns ?? []).length === 0 ? (
          <EmptyState
            title="Sin campañas"
            description="Agregá ?utm_source=instagram&utm_medium=social&utm_campaign=estreno a los links que compartas y van a aparecer acá."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className={ui.overline}>
                  <th className="px-3 pb-2 font-semibold">Fuente</th>
                  <th className="px-3 pb-2 font-semibold">Medio</th>
                  <th className="px-3 pb-2 font-semibold">Campaña</th>
                  <th className="px-3 pb-2 text-right font-semibold">Visitas</th>
                  <th className="px-3 pb-2 text-right font-semibold">Newsletter</th>
                </tr>
              </thead>
              <tbody>
                {data.topCampaigns.map((r) => (
                  <tr key={`${r.source}|${r.medium}|${r.campaign}`} className="border-t border-adm-line">
                    <td className="px-3 py-2 font-semibold text-adm-fg">{r.source}</td>
                    <td className="px-3 py-2 text-adm-muted">{r.medium ?? '—'}</td>
                    <td className="px-3 py-2 text-adm-muted">{r.campaign ?? '—'}</td>
                    <td className="px-3 py-2 text-right font-bold tabular-nums text-adm-fg">{nf.format(r.visits)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-adm-muted">{nf.format(r.leads)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card
        title="Mapa de calor"
        description={
          data.heatmapPathClicks > 0
            ? `${nf.format(data.heatmapPathClicks)} clics en ${data.heatmapPathLabel ?? data.heatmapPath?.split('?')[0] ?? '—'}`
            : 'Dónde hacen clic los visitantes en la página más usada.'
        }
        icon={Map}
      >
        {!grid ? (
          <EmptyState title="Sin clics registrados" description="Todavía no hay clics en los últimos 7 días." />
        ) : (
          <div className="flex w-full min-w-0 justify-center">
            <div className="flex w-full max-w-[min(100%,44rem)] flex-col items-center gap-1.5">
              <span className={ui.overline}>Arriba de la pantalla</span>
              <div
                className="aspect-square min-h-0 w-full min-w-0 max-w-[min(100%,min(90vw,30rem))] rounded-[12px] border border-adm-line bg-adm-raised p-1"
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${grid[0]?.length ?? 0}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${grid.length}, minmax(0, 1fr))`,
                  gap: 1,
                }}
              >
                {grid.flatMap((row, y) =>
                  row.map((v, xi) => {
                    const intensity = Math.min(1, v / max);
                    return (
                      <div
                        key={`${y}-${xi}`}
                        title={`${v} clic${v === 1 ? '' : 's'} · columna ${xi + 1}/${row.length} · fila ${y + 1}/${grid.length}`}
                        className="min-h-0 min-w-0 rounded-[2px]"
                        style={{ backgroundColor: `rgba(0,114,206,${0.08 + intensity * 0.92})` }}
                      />
                    );
                  }),
                )}
              </div>
              <span className={ui.overline}>Abajo de la pantalla</span>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
