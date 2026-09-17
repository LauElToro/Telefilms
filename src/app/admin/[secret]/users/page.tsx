import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import AdminNav from '@/components/admin/AdminNav';
import AdminUsersClient from '@/components/admin/AdminUsersClient';

type Props = { params: Promise<{ secret: string }> };

export default async function AdminUsersPage({ params }: Props) {
  const { secret } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <AdminNav secret={secret} />
      <h1 className="mb-6 text-2xl font-semibold text-white">Usuarios y permisos</h1>
      <AdminUsersClient secret={secret} />
    </div>
  );
}
