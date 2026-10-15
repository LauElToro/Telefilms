import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import { getAdminSessionUser } from '@/lib/adminSession';
import { filmEditorViewer } from '@/lib/adminFilmViewer';
import AdminShell from '@/components/admin/AdminShell';
import FilmEditorClient from '@/components/admin/FilmEditorClient';

type Props = { params: Promise<{ secret: string; id: string }> };

export default async function EditFilmPage({ params }: Props) {
  const { secret, id } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);
  const user = await getAdminSessionUser();

  return (
    <AdminShell secret={secret}>
      <FilmEditorClient secret={secret} filmId={id} viewer={filmEditorViewer(user)} />
    </AdminShell>
  );
}
