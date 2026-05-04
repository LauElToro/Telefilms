'use client';

import { useEffect, useState } from 'react';
import { BarChart2, Eye, Map, MousePointer2, Search, Tags } from 'lucide-react';

type TopPathRow = { path: string; count: number; title: string; detail: string };
type NamedCount = { name: string; count: number };

type Stats = {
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

  if (err) return <p className="text-red-400">{err}</p>;
  if (!data) return <p className="text-zinc-500">Cargando…</p>;

  if (!data.db) {
    return (
      <div className="rounded-xl border border-amber-900/50 bg-amber-950/30 p-4 text-sm text-amber-200">
        Sin base de datos: configura <code className="text-amber-100">DATABASE_URL</code> y ejecuta{' '}
        <code className="text-amber-100">npx prisma db push</code> para activar visitas y mapa de calor.
      </div>
    );
  }

  const max = data.heatmapMax || 1;
  const grid = data.heatmapGrid;
  const card =
    'rounded-2xl border border-zinc-800/90 bg-gradient-to-b from-zinc-900/90 to-zinc-950/95 p-5 shadow-lg shadow-black/20';
  const emptyListBox =
    'rounded-lg border border-dashed border-zinc-800/80 bg-zinc-950/40 px-4 py-3 text-center text-sm text-zinc-500';

  return (
    <div className="space-y-8">
      <div className="grid items-start gap-5 lg:grid-cols-12">
        <div className={`${card} h-fit lg:col-span-4`}>
          <div className="flex items-center gap-2 text-zinc-500">
            <Eye className="h-4 w-4 shrink-0 text-brand-blue" aria-hidden />
            <p className="text-xs font-semibold uppercase tracking-wider">Visitas · 7 días</p>
          </div>
          <p className="mt-3 text-4xl font-bold tabular-nums tracking-tight text-white">{data.pageViews7d}</p>
          <p className="mt-2 text-xs leading-relaxed text-zinc-500">
            Incluye URLs con filtros de Nuestro catálogo cuando la barra de dirección los lleva.
          </p>
        </div>

        <div className={`${card} lg:col-span-8`}>
          <div className="flex items-center gap-2 text-zinc-500">
            <BarChart2 className="h-4 w-4 shrink-0 text-brand-blue" aria-hidden />
            <p className="text-xs font-semibold uppercase tracking-wider">Rutas más vistas</p>
          </div>
          <ul className="mt-4 max-h-[min(22rem,50vh)] space-y-0 divide-y divide-zinc-800/80 overflow-auto pr-1">
            {data.topPaths.length === 0 ? (
              <li className="py-6 text-center text-sm text-zinc-600">Aún no hay datos.</li>
            ) : (
              data.topPaths.map((r) => (
                <li key={r.path} className="flex flex-col gap-1 py-3 first:pt-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium leading-snug text-white">{r.title}</p>
                    <p className="mt-0.5 break-all font-mono text-[11px] leading-relaxed text-zinc-500">{r.detail}</p>
                  </div>
                  <span className="shrink-0 rounded-md bg-zinc-800/80 px-2 py-1 text-xs font-semibold tabular-nums text-zinc-300">
                    {r.count}
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className={card}>
          <div className="flex items-center gap-2 text-zinc-500">
            <Search className="h-4 w-4 shrink-0 text-brand-blue" aria-hidden />
            <p className="text-xs font-semibold uppercase tracking-wider">Búsquedas en Nuestro catálogo</p>
          </div>
          <p className="mt-1 text-xs text-zinc-500">Texto del filtro (7 días, muestra reciente).</p>
          {data.topBrowseQueries.length === 0 ? (
            <div className={`${emptyListBox} mt-3`}>
              Sin búsquedas con <code className="text-zinc-400">?q=</code> en la URL en ese período.
            </div>
          ) : (
            <ul className="mt-4 max-h-64 space-y-2 overflow-auto">
              {data.topBrowseQueries.map((r) => (
                <li
                  key={r.name}
                  className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800/60 bg-zinc-950/50 px-3 py-2"
                >
                  <span className="min-w-0 truncate text-sm text-zinc-200">«{r.name}»</span>
                  <span className="shrink-0 text-xs tabular-nums text-zinc-500">{r.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={card}>
          <div className="flex items-center gap-2 text-zinc-500">
            <Tags className="h-4 w-4 shrink-0 text-brand-blue" aria-hidden />
            <p className="text-xs font-semibold uppercase tracking-wider">Géneros elegidos (Nuestro catálogo)</p>
          </div>
          <p className="mt-1 text-xs text-zinc-500">Parámetro <code className="text-zinc-400">genres</code> en la URL.</p>
          {data.topBrowseGenres.length === 0 ? (
            <div className={`${emptyListBox} mt-3`}>Sin filtros por género en la muestra de esos días.</div>
          ) : (
            <ul className="mt-4 max-h-64 space-y-2 overflow-auto">
              {data.topBrowseGenres.map((r) => (
                <li
                  key={r.name}
                  className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800/60 bg-zinc-950/50 px-3 py-2"
                >
                  <span className="min-w-0 truncate text-sm text-zinc-200">{r.name}</span>
                  <span className="shrink-0 text-xs tabular-nums text-zinc-500">{r.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className={card}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-zinc-500">
              <Map className="h-4 w-4 shrink-0 text-brand-blue" aria-hidden />
              <h2 className="text-sm font-semibold uppercase tracking-wider">Mapa de calor · 7 días</h2>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
              Solo se muestran clics de la ruta con más actividad (así el patrón corresponde a una misma pantalla). Cada
              celda es una zona del viewport: <strong className="text-zinc-300">horizontal</strong> de izquierda a derecha,{' '}
              <strong className="text-zinc-300">vertical</strong> de arriba a abajo, según la posición del clic al momento
              del evento.
            </p>
          </div>
          {data.heatmapPathClicks > 0 ? (
            <div className="flex items-center gap-2 rounded-lg border border-zinc-700/80 bg-zinc-950/60 px-3 py-2 text-xs text-zinc-400">
              <MousePointer2 className="h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden />
              <span>
                <span className="font-semibold text-zinc-300">{data.heatmapPathClicks}</span> clics en{' '}
                <span className="text-zinc-200">{data.heatmapPathLabel ?? data.heatmapPath?.split('?')[0] ?? '—'}</span>
              </span>
            </div>
          ) : null}
        </div>

        {!grid ? (
          <p className="mt-6 text-sm text-zinc-500">Todavía no hay clics registrados en los últimos 7 días.</p>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(14rem,0.42fr)_minmax(0,1fr)] lg:items-center">
            <div className="order-2 space-y-3 text-xs leading-relaxed text-zinc-500 lg:order-1 lg:max-w-md">
              <p>
                Más azul = más clics en esa zona del viewport. Útil cuando la ruta es siempre la misma pantalla (por
                ejemplo Nuestro catálogo).
              </p>
              <p className="hidden sm:block">
                Si rediseñás el sitio, compará ventanas cortas de tiempo: la grilla refleja la plantilla actual.
              </p>
            </div>
            <div className="order-1 flex w-full min-w-0 justify-center lg:order-2">
              <div className="flex w-full max-w-[min(100%,44rem)] flex-col items-center gap-1">
                <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-600">Arriba del viewport</span>
                <div
                  className="aspect-square min-h-0 w-full min-w-0 max-w-[min(100%,min(90vw,30rem))]"
                    style={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(${grid[0]?.length ?? 0}, minmax(0, 1fr))`,
                      gridTemplateRows: `repeat(${grid.length}, minmax(0, 1fr))`,
                      gap: 1,
                      padding: 4,
                      borderRadius: 12,
                      border: '1px solid rgba(63, 63, 70, 0.85)',
                      backgroundColor: 'rgb(9 9 11)',
                      boxShadow: 'inset 0 2px 8px rgb(0 0 0 / 0.35)',
                    }}
                  >
                    {grid.flatMap((row, y) =>
                      row.map((v, xi) => {
                        const intensity = Math.min(1, v / max);
                        const bg = `rgba(59,130,246,${0.12 + intensity * 0.88})`;
                        return (
                          <div
                            key={`${y}-${xi}`}
                            title={`${v} clic${v === 1 ? '' : 'es'} · columna ${xi + 1}/${row.length} · fila ${y + 1}/${grid.length}`}
                            className="min-h-0 min-w-0"
                            style={{ backgroundColor: bg }}
                          />
                        );
                      }),
                    )}
                </div>
                <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-600">Abajo del viewport</span>
                <p className="text-center text-[10px] text-zinc-600">
                  Eje horizontal: izquierda de la ventana → derecha
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
