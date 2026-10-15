import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Lock } from 'lucide-react';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import { getPrisma } from '@/lib/prisma';
import { getAdminSessionUser } from '@/lib/adminSession';
import { canAccessModule, canMutateCanonical, contentRegionForUser, resolveAdminRegion } from '@/lib/adminAuth';
import AdminShell from '@/components/admin/AdminShell';
import AdminBannerPickerClient from '@/components/admin/AdminBannerPickerClient';
import { EmptyState, Notice, PageHeader, cx, ui } from '@/components/admin/ui';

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
      <AdminShell secret={secret}>
        <PageHeader title="Banners de portada" />
        <Notice tone="warn" title="Sin base de datos">
          Configurá la base de datos para gestionar el carrusel.
        </Notice>
      </AdminShell>
    );
  }

  const user = await getAdminSessionUser();
  if (!user || !canAccessModule(user, 'home') || !canMutateCanonical(user)) {
    return (
      <AdminShell secret={secret}>
        <EmptyState
          icon={Lock}
          title="Los banners los gestiona el equipo regional"
          description="Tu usuario no tiene permiso para editar el carrusel de la portada."
          action={
            <Link href={`/admin/${secret}/films`} className={ui.btnSecondary}>
              Ir a Películas
            </Link>
          }
        />
      </AdminShell>
    );
  }

  const { region: requested } = await searchParams;
  const region = resolveAdminRegion(user, requested);
  const canSwitch = contentRegionForUser(user) === null;

  const [films, banners] = await Promise.all([
    prisma.film.findMany({
      where: { region },
      orderBy: { title: 'asc' },
      select: { id: true, title: true, year: true, thumbnailUrl: true, published: true, bannerOrder: true },
    }),
    prisma.homeBanner.findMany({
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
    }),
  ]);

  const tab = (r: 'LATAM' | 'EU', label: string) => (
    <Link
      href={`/admin/${secret}/films/banners?region=${r}`}
      aria-current={region === r ? 'page' : undefined}
      className={cx(
        'inline-flex h-8 items-center rounded-[9px] px-3 text-[13px] font-semibold transition-colors',
        region === r ? 'bg-adm-card text-adm-fg shadow-sm ring-1 ring-adm-line-strong' : 'text-adm-muted hover:text-adm-fg',
      )}
    >
      {label}
    </Link>
  );

  return (
    <AdminShell secret={secret}>
      <AdminBannerPickerClient
        key={region}
        secret={secret}
        region={region}
        films={films}
        banners={banners}
        regionSwitch={
          canSwitch ? (
            <div className="flex items-center gap-3">
              <span className={ui.overline}>Portada de</span>
              <nav className="inline-flex gap-1 rounded-[12px] border border-adm-line bg-adm-raised/70 p-1">
                {tab('LATAM', 'LATAM')}
                {tab('EU', 'España')}
              </nav>
            </div>
          ) : null
        }
      />
    </AdminShell>
  );
}
