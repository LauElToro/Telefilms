'use client';

import { useEffect, useState } from 'react';

type Stats = {
  db: boolean;
  pageViews7d: number;
  topPaths: { path: string; count: number }[];
  heatmapGrid: number[][] | null;
  heatmapMax: number;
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

  return (
    <div className="space-y-10">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
          <p className="text-xs uppercase tracking-wide text-zinc-500">Visitas (7 días)</p>
          <p className="mt-1 text-3xl font-semibold text-white">{data.pageViews7d}</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 sm:col-span-2">
          <p className="text-xs uppercase tracking-wide text-zinc-500">Rutas más vistas</p>
          <ul className="mt-2 max-h-36 space-y-1 overflow-auto text-sm text-zinc-300">
            {data.topPaths.length === 0 ? (
              <li className="text-zinc-600">Aún no hay datos.</li>
            ) : (
              data.topPaths.map((r) => (
                <li key={r.path} className="flex justify-between gap-4">
                  <span className="truncate font-mono text-xs">{r.path}</span>
                  <span className="shrink-0 text-zinc-400">{r.count}</span>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-medium text-white">Mapa de calor (clics normalizados, 7 días)</h2>
        {!grid ? (
          <p className="text-sm text-zinc-500">Sin datos de clics.</p>
        ) : (
          <div
            className="inline-grid gap-px rounded-lg border border-zinc-800 p-1"
            style={{
              gridTemplateColumns: `repeat(${grid[0]?.length ?? 0}, minmax(0, 1fr))`,
            }}
          >
            {grid.flatMap((row, y) =>
              row.map((v, xi) => {
                const intensity = Math.min(1, v / max);
                const bg = `rgba(59,130,246,${0.15 + intensity * 0.85})`;
                return (
                  <div
                    key={`${y}-${xi}`}
                    title={`${v} clics`}
                    className="h-3 w-3 sm:h-4 sm:w-4"
                    style={{ backgroundColor: bg }}
                  />
                );
              }),
            )}
          </div>
        )}
      </div>
    </div>
  );
}
