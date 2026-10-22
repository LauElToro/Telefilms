import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GalleryHorizontalEnd, Plus } from 'lucide-react';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import { getPrisma } from '@/lib/prisma';
import { getAdminSessionUser } from '@/lib/adminSession';
import { adminContentWhere, canAccessModule, canMutateCanonical, contentRegionForUser } from '@/lib/adminAuth';
import { countryOptionsForUser } from '@/lib/adminFilmViewer';
import { countryLabel } from '@/lib/countries';
import AdminShell from '@/components/admin/AdminShell';
import AdminFilmsTableClient, { type FilmStatusFilter } from '@/components/admin/AdminFilmsTableClient';
import { Notice, PageHeader, ui } from '@/components/admin/ui';

type Props = {
  params: Promise<{ secret: string }>;
  searchParams: Promise<{ estado?: string }>;
};

const STATUS: Record<string, FilmStatusFilter> = {
  publicada: 'published',
  borrador: 'draft',
  banner: 'banner',
};

export default async function AdminFilmsPage({ params, searchParams }: Props) {
  const { secret } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);
  const b = `/admin/${secret}`;

  const prisma = getPrisma();
  if (!prisma) {
    return (
      <AdminShell secret={secret}>
        <PageHeader title="Películas" />
        <Notice tone="warn" title="Sin base de datos">
          Configurá <code>DATABASE_URL</code> y ejecutá <code>npx prisma db push</code> para gestionar películas.
        </Notice>
      </AdminShell>
    );
  }

  const user = await getAdminSessionUser();
  const region = user ? contentRegionForUser(user) : null;
  const canonical = !!user && canMutateCanonical(user);
  const ownCountry = user?.scope === 'COUNTRY' ? user.country : null;
  const films = await prisma.film.findMany({
    where: user ? adminContentWhere(user) : {},
    select: {
      id: true,
      title: true,
      subtitle: true,
      director: true,
      castText: true,
      year: true,
      published: true,
      bannerOrder: true,
      thumbnailUrl: true,
      region: true,
      country: true,
      updatedAt: true,
    },
    orderBy: { updatedAt: 'desc' },
  });

  const { estado } = await searchParams;

  return (
    <AdminShell secret={secret}>
      <PageHeader
        title="Películas"
        subtitle={
          canonical
            ? 'Fichas del catálogo: textos, reparto, imágenes, tráiler y publicación.'
            : `Ajustá cómo se ve cada película en ${countryLabel(ownCountry) || 'tu país'} o cargá películas propias que solo se ven ahí.`
        }
        actions={
          <>
            {canonical && user && canAccessModule(user, 'home') ? (
              <Link href={`${b}/films/banners`} className={ui.btnSecondary}>
                <GalleryHorizontalEnd className="h-4 w-4" aria-hidden />
                Banners de portada
              </Link>
            ) : null}
            {canonical || ownCountry ? (
              <Link href={`${b}/films/new`} className={ui.btnPrimary}>
                <Plus className="h-4 w-4" aria-hidden />
                {canonical ? 'Nueva película' : `Nueva película de ${countryLabel(ownCountry)}`}
              </Link>
            ) : null}
          </>
        }
      />

      <AdminFilmsTableClient
        secret={secret}
        films={films.map((f) => ({ ...f, updatedAt: f.updatedAt.toISOString() }))}
        canDelete={canonical}
        ownCountry={ownCountry}
        showRegion={region === null}
        countries={user ? countryOptionsForUser(user) : []}
        initialStatus={STATUS[estado ?? ''] ?? 'all'}
      />
    </AdminShell>
  );
}
