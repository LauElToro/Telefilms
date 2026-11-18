import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import AdminShell from '@/components/admin/AdminShell';
import MetaConnectClient from '@/components/admin/MetaConnectClient';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ secret: string }> };

export default async function AdminMetaPage({ params }: Props) {
  const { secret } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);

  return (
    <AdminShell secret={secret}>
      <Suspense fallback={null}>
        <MetaConnectClient secret={secret} />
      </Suspense>
    </AdminShell>
  );
}
