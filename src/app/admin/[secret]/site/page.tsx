import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import { getPrisma } from '@/lib/prisma';
import AdminShell from '@/components/admin/AdminShell';
import SiteSettingsClient from '@/components/admin/SiteSettingsClient';
import { Notice, PageHeader } from '@/components/admin/ui';

type Props = { params: Promise<{ secret: string }> };

export default async function AdminSitePage({ params }: Props) {
  const { secret } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);

  return (
    <AdminShell secret={secret}>
      {getPrisma() ? (
        <SiteSettingsClient secret={secret} />
      ) : (
        <>
          <PageHeader title="Sitio web" />
          <Notice tone="warn" title="Sin base de datos">
            Configurá <code>DATABASE_URL</code> para editar el sitio.
          </Notice>
        </>
      )}
    </AdminShell>
  );
}
