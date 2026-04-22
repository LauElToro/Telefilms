import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import AdminNav from '@/components/admin/AdminNav';
import AdminBackLink from '@/components/admin/AdminBackLink';
import PressEditorClient from '@/components/admin/PressEditorClient';

type Props = { params: Promise<{ secret: string; id: string }> };

export default async function EditPressPage({ params }: Props) {
  const { secret, id } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <AdminNav secret={secret} />
      <AdminBackLink href={`/admin/${secret}/press`} label="Volver a Prensa" />
      <PressEditorClient secret={secret} articleId={id} />
    </div>
  );
}
