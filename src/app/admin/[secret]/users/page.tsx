import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import AdminShell from '@/components/admin/AdminShell';
import AdminUsersClient from '@/components/admin/AdminUsersClient';

type Props = { params: Promise<{ secret: string }> };

export default async function AdminUsersPage({ params }: Props) {
  const { secret } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);

  return (
    <AdminShell secret={secret}>
      <AdminUsersClient secret={secret} />
    </AdminShell>
  );
}
