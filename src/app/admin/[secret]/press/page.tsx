import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import { getPrisma } from '@/lib/prisma';
import AdminNav from '@/components/admin/AdminNav';
import AdminPressDelete from '@/components/admin/AdminPressDelete';

type Props = { params: Promise<{ secret: string }> };

export default async function AdminPressPage({ params }: Props) {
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
          <code className="text-white">npx prisma db push</code>.
        </p>
      </div>
    );
  }

  const items = await prisma.pressArticle.findMany({ orderBy: { updatedAt: 'desc' } });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <AdminNav secret={secret} />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-white">Prensa</h1>
        <Link
          href={`/admin/${secret}/press/new`}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
        >
          Nueva publicación
        </Link>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-800">
        <table className="min-w-full text-left text-sm text-zinc-300">
          <thead className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase text-zinc-500">
            <tr>
              <th className="px-4 py-3">Título</th>
              <th className="px-4 py-3">Categoría</th>
              <th className="px-4 py-3">Publicada</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {items.map((a) => (
              <tr key={a.id} className="border-b border-zinc-800/80 hover:bg-zinc-900/40">
                <td className="px-4 py-3">
                  <p className="font-medium text-white">{a.title}</p>
                  {a.titleEn?.trim() ? (
                    <p className="mt-0.5 text-xs text-zinc-500">EN: {a.titleEn}</p>
                  ) : (
                    <p className="mt-0.5 text-xs text-zinc-600">Sin título EN</p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span>{a.category}</span>
                  {a.categoryEn?.trim() ? (
                    <span className="mt-0.5 block text-xs text-zinc-500">EN: {a.categoryEn}</span>
                  ) : null}
                </td>
                <td className="px-4 py-3">{a.published ? 'Sí' : 'No'}</td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/${secret}/press/${a.id}/edit`}
                    className="mr-3 text-blue-400 hover:underline"
                  >
                    Editar
                  </Link>
                  <AdminPressDelete secret={secret} id={a.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 ? (
          <p className="p-6 text-center text-zinc-500">No hay notas. Crea la primera.</p>
        ) : null}
      </div>
    </div>
  );
}
