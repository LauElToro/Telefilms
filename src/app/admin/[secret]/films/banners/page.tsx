import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import { getPrisma } from '@/lib/prisma';
import { getAdminSessionUser } from '@/lib/adminSession';
import { canAccessModule, canMutateCanonical, contentRegionForUser, resolveAdminRegion } from '@/lib/adminAuth';
import AdminNav from '@/components/admin/AdminNav';
import AdminBackLink from '@/components/admin/AdminBackLink';
import AdminBannerPickerClient from '@/components/admin/AdminBannerPickerClient';

type Props = {
  params: Promise<{ secret: string }>;
  searchParams: Promise<{ region?: string }>;
};

export default async function AdminBannersPage({ params, searchParams }: Props) {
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

  const user = await getAdminSessionUser();
  if (!user || !canAccessModule(user, 'home') || !canMutateCanonical(user)) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <AdminNav secret={secret} />
        <AdminBackLink href={`/admin/${secret}/films`} label="Volver a Películas" />
        <p className="mt-4 text-zinc-400">
          Los banners de la portada los gestiona el equipo regional. Tu usuario no tiene permiso para editarlos.
        </p>
      </div>
    );
  }

  const { region: requested } = await searchParams;
  const region = resolveAdminRegion(user, requested);
  const canSwitch = contentRegionForUser(user) === null;

  const films = await prisma.film.findMany({
    where: { region },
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
    where: { region },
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

  const tab = (r: 'LATAM' | 'EU', label: string) => (
    <Link
      href={`/admin/${secret}/films/banners?region=${r}`}
      className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
        region === r ? 'bg-zinc-800 text-white ring-1 ring-white/10' : 'text-zinc-400 hover:text-white'
      }`}
    >
      {label}
    </Link>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <AdminNav secret={secret} />
      <AdminBackLink href={`/admin/${secret}/films`} label="Volver a Películas" />
      {canSwitch ? (
        <div className="mx-auto mb-6 flex max-w-4xl items-center gap-2">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-zinc-500">Portada de</span>
          {tab('LATAM', 'LATAM')}
          {tab('EU', 'España')}
        </div>
      ) : null}
      <AdminBannerPickerClient key={region} secret={secret} region={region} films={films} banners={banners} />
    </div>
  );
}
