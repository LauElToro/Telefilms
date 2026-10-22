import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Lock } from 'lucide-react';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import { getPrisma } from '@/lib/prisma';
import { getAdminSessionUser } from '@/lib/adminSession';
import { canAccessModule, canMutateCanonical } from '@/lib/adminAuth';
import AdminShell from '@/components/admin/AdminShell';
import AdminActorsClient from '@/components/admin/AdminActorsClient';
import { EmptyState, Notice, PageHeader, ui } from '@/components/admin/ui';

type Props = { params: Promise<{ secret: string }> };

export default async function AdminActorsPage({ params }: Props) {
  const { secret } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);

  const prisma = getPrisma();
  if (!prisma) {
    return (
      <AdminShell secret={secret}>
        <PageHeader title="Actores" />
        <Notice tone="warn" title="Sin base de datos">
          Configurá <code>DATABASE_URL</code> y ejecutá <code>npx prisma db push</code>.
        </Notice>
      </AdminShell>
    );
  }

  const user = await getAdminSessionUser();
  if (!user || !canAccessModule(user, 'films') || !canMutateCanonical(user)) {
    return (
      <AdminShell secret={secret}>
        <EmptyState
          icon={Lock}
          title="Los actores los gestiona el equipo regional"
          description="Tu usuario no tiene permiso para editar fotos y nombres de actores."
          action={
            <Link href={`/admin/${secret}/films`} className={ui.btnSecondary}>
              Ir a Películas
            </Link>
          }
        />
      </AdminShell>
    );
  }

  const rows = await prisma.actor.findMany({
    select: { id: true, name: true, photoUrl: true, updatedAt: true, _count: { select: { films: true } } },
    orderBy: { updatedAt: 'desc' },
  });

  return (
    <AdminShell secret={secret}>
      <AdminActorsClient
        secret={secret}
        actors={rows.map((a) => ({
          id: a.id,
          name: a.name,
          photoUrl: a.photoUrl,
          films: a._count.films,
          updatedAt: a.updatedAt.toISOString(),
        }))}
      />
    </AdminShell>
  );
}
