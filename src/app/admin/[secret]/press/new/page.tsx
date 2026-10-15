import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import AdminShell from '@/components/admin/AdminShell';
import PressEditorClient from '@/components/admin/PressEditorClient';

type Props = { params: Promise<{ secret: string }> };

export default async function NewPressPage({ params }: Props) {
  const { secret } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);

  return (
    <AdminShell secret={secret}>
      <PressEditorClient secret={secret} />
    </AdminShell>
  );
}
