import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import AdminNav from '@/components/admin/AdminNav';
import AdminBackLink from '@/components/admin/AdminBackLink';
import FilmEditorClient from '@/components/admin/FilmEditorClient';

type Props = { params: Promise<{ secret: string; id: string }> };

export default async function EditFilmPage({ params }: Props) {
  const { secret, id } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <AdminNav secret={secret} />
      <AdminBackLink href={`/admin/${secret}/films`} label="Volver a Películas" />
      <FilmEditorClient secret={secret} filmId={id} />
    </div>
  );
}
