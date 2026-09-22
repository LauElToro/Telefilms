import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import { getPrisma } from '@/lib/prisma';
import AdminNav from '@/components/admin/AdminNav';
import AdminBackLink from '@/components/admin/AdminBackLink';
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
        <AdminBackLink href={`/admin/${secret}/films`} label="Volver a Películas" />
        <p className="mt-4 text-amber-200">
          Configura la base de datos para gestionar el banner.
        </p>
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

  const banners = await prisma.homeBanner.findMany({
    orderBy: [{ bannerOrder: 'asc' }, { updatedAt: 'desc' }],
    select: {
      id: true,
      imageUrl: true,
      videoUrl: true,
      linkUrl: true,
      title: true,
      subtitle: true,
      year: true,
      published: true,
      bannerOrder: true,
    },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <AdminNav secret={secret} />
      <AdminBackLink href={`/admin/${secret}/films`} label="Volver a Películas" />
      <AdminBannerPickerClient secret={secret} films={films} banners={banners} />
    </div>
  );
}
