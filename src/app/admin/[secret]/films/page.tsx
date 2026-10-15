import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import { getPrisma } from '@/lib/prisma';
import { getAdminSessionUser } from '@/lib/adminSession';
import { contentRegionForUser } from '@/lib/adminAuth';
import AdminNav from '@/components/admin/AdminNav';
import AdminFilmsTableClient from '@/components/admin/AdminFilmsTableClient';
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

  const user = await getAdminSessionUser();
  const region = user ? contentRegionForUser(user) : null;
  const films = await prisma.film.findMany({
    where: region ? { region } : {},
    select: {
      id: true,
      title: true,
      subtitle: true,
      director: true,
      castText: true,
      year: true,
      published: true,
      bannerOrder: true,
    },
    orderBy: { title: 'asc' },
  });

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

      <AdminFilmsTableClient secret={secret} films={films} />
    </div>
  );
}
