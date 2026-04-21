import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import { getPrisma } from '@/lib/prisma';
import AdminNav from '@/components/admin/AdminNav';
import AdminBannerPickerClient from '@/components/admin/AdminBannerPickerClient';

type Props = { params: Promise<{ secret: string }> };

export default async function AdminBannersPage({ params }: Props) {
  const { secret } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);

  const prisma = getPrisma();
  if (!prisma) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <AdminNav secret={secret} />
        <p className="mt-4 text-amber-200">
          Configura la base de datos para gestionar el banner.
        </p>
        <Link href={`/admin/${secret}/films`} className="mt-4 inline-block text-blue-400 hover:underline">
          Volver
        </Link>
      </div>
    );
  }

  const films = await prisma.film.findMany({
    orderBy: { title: 'asc' },
    select: {
      id: true,
      title: true,
      year: true,
      thumbnailUrl: true,
      published: true,
      bannerOrder: true,
    },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <AdminNav secret={secret} />
      <AdminBannerPickerClient secret={secret} films={films} />
    </div>
  );
}
