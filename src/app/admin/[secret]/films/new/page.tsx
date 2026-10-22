import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Lock } from 'lucide-react';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import { getAdminSessionUser } from '@/lib/adminSession';
import { canMutateCanonical } from '@/lib/adminAuth';
import { filmEditorViewer } from '@/lib/adminFilmViewer';
import AdminShell from '@/components/admin/AdminShell';
import FilmEditorClient from '@/components/admin/FilmEditorClient';
import { EmptyState, ui } from '@/components/admin/ui';

type Props = { params: Promise<{ secret: string }> };

export default async function NewFilmPage({ params }: Props) {
  const { secret } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);
  const user = await getAdminSessionUser();

  return (
    <AdminShell secret={secret}>
      {user && (canMutateCanonical(user) || (user.scope === 'COUNTRY' && user.country)) ? (
        <FilmEditorClient secret={secret} viewer={filmEditorViewer(user)} />
      ) : (
        <EmptyState
          icon={Lock}
          title="Las películas nuevas las carga el equipo regional"
          description="Tu usuario no tiene un país asignado para cargar películas propias."
          action={
            <Link href={`/admin/${secret}/films`} className={ui.btnSecondary}>
              Ir a Películas
            </Link>
          }
        />
      )}
    </AdminShell>
  );
}
