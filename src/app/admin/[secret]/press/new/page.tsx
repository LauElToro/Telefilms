import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import AdminNav from '@/components/admin/AdminNav';
import AdminBackLink from '@/components/admin/AdminBackLink';
import PressEditorClient from '@/components/admin/PressEditorClient';

type Props = { params: Promise<{ secret: string }> };

export default async function NewPressPage({ params }: Props) {
  const { secret } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <AdminNav secret={secret} />
      <AdminBackLink href={`/admin/${secret}/press`} label="Volver a Prensa" />
      <PressEditorClient secret={secret} />
    </div>
  );
}
