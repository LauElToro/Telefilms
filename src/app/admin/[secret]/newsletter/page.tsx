import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import AdminShell from '@/components/admin/AdminShell';
import AdminNewsletterClient from '@/components/admin/AdminNewsletterClient';

type Props = { params: Promise<{ secret: string }> };

export default async function AdminNewsletterPage({ params }: Props) {
  const { secret } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);

  return (
    <AdminShell secret={secret}>
      <AdminNewsletterClient secret={secret} />
    </AdminShell>
  );
}
