import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import { getPrisma } from '@/lib/prisma';
import AdminNav from '@/components/admin/AdminNav';
import AdminFilmDelete from '@/components/admin/AdminFilmDelete';
type Props = { params: Promise<{ secret: string }> };

export default async function AdminFilmsPage({ params }: Props) {
  const { secret } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);

  const prisma = getPrisma();
  if (!prisma) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <AdminNav secret={secret} />
        <p className="mt-4 text-amber-200">
          Configura <code className="text-white">DATABASE_URL</code> y ejecuta{' '}
          <code className="text-white">npx prisma db push</code> para gestionar películas.
        </p>
      </div>
    );
  }

  const films = await prisma.film.findMany({ orderBy: { updatedAt: 'desc' } });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <AdminNav secret={secret} />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-white">Películas</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/admin/${secret}/films/new`}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Nueva película
          </Link>
          <Link
            href={`/admin/${secret}/films/banners`}
            className="rounded-lg border border-zinc-600 bg-zinc-900 px-4 py-2 text-sm font-semibold text-zinc-100 hover:border-brand-blue/50 hover:bg-zinc-800"
          >
            Selecciona banners
          </Link>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-800">
        <table className="min-w-full text-left text-sm text-zinc-300">
          <thead className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase text-zinc-500">
            <tr>
              <th className="px-4 py-3">Título</th>
              <th className="px-4 py-3">Año</th>
              <th className="px-4 py-3">Publicada</th>
              <th className="px-4 py-3">Banner</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {films.map((f) => (
              <tr key={f.id} className="border-b border-zinc-800/80 hover:bg-zinc-900/40">
                <td className="px-4 py-3 font-medium text-white">{f.title}</td>
                <td className="px-4 py-3">{f.year}</td>
                <td className="px-4 py-3">{f.published ? 'Sí' : 'No'}</td>
                <td className="px-4 py-3">{f.bannerOrder ?? '—'}</td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/${secret}/films/${f.id}/edit`}
                    className="mr-3 text-blue-400 hover:underline"
                  >
                    Editar
                  </Link>
                  <AdminFilmDelete secret={secret} id={f.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {films.length === 0 ? (
          <p className="p-6 text-center text-zinc-500">No hay películas. Crea la primera.</p>
        ) : null}
      </div>
    </div>
  );
}
