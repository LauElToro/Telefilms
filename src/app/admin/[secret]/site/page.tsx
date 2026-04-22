import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import { getPrisma } from '@/lib/prisma';
import AdminNav from '@/components/admin/AdminNav';
import AdminBackLink from '@/components/admin/AdminBackLink';
import SiteSettingsClient from '@/components/admin/SiteSettingsClient';

type Props = { params: Promise<{ secret: string }> };

export default async function AdminSitePage({ params }: Props) {
  const { secret } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);

  const prisma = getPrisma();
  if (!prisma) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <AdminNav secret={secret} />
        <AdminBackLink href={`/admin/${secret}`} label="Volver al panel" />
        <p className="mt-4 text-amber-200">
          Configura <code className="text-white">DATABASE_URL</code> para editar el sitio.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <AdminNav secret={secret} />
      <AdminBackLink href={`/admin/${secret}`} label="Volver al panel" />
      <h1 className="mb-6 text-2xl font-semibold text-white">Sitio web</h1>
      <SiteSettingsClient secret={secret} />
    </div>
  );
}
