import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Plus } from 'lucide-react';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import { getPrisma } from '@/lib/prisma';
import { getAdminSessionUser } from '@/lib/adminSession';
import { adminContentWhere, contentRegionForUser } from '@/lib/adminAuth';
import { countryLabel } from '@/lib/countries';
import AdminShell from '@/components/admin/AdminShell';
import AdminPressTableClient from '@/components/admin/AdminPressTableClient';
import { Notice, PageHeader, ui } from '@/components/admin/ui';

type Props = { params: Promise<{ secret: string }> };

export default async function AdminPressPage({ params }: Props) {
  const { secret } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);

  const prisma = getPrisma();
  if (!prisma) {
    return (
      <AdminShell secret={secret}>
        <PageHeader title="Noticias" />
        <Notice tone="warn" title="Sin base de datos">
          Configurá <code>DATABASE_URL</code> y ejecutá <code>npx prisma db push</code>.
        </Notice>
      </AdminShell>
    );
  }

  const user = await getAdminSessionUser();
  const region = user ? contentRegionForUser(user) : null;
  const rows = await prisma.pressArticle.findMany({
    where: user ? adminContentWhere(user) : {},
    select: {
      id: true,
      title: true,
      titleEn: true,
      category: true,
      categoryEn: true,
      author: true,
      published: true,
      publishedAt: true,
      imageUrl: true,
      featuredOnHome: true,
      featuredInCarousel: true,
      externalUrl: true,
      region: true,
      country: true,
      updatedAt: true,
    },
    orderBy: { updatedAt: 'desc' },
  });

  return (
    <AdminShell secret={secret}>
      <PageHeader
        title="Noticias"
        subtitle="Notas de prensa y novedades. Pueden ser una nota propia o un enlace a un medio."
        actions={
          <Link href={`/admin/${secret}/press/new`} className={ui.btnPrimary}>
            <Plus className="h-4 w-4" aria-hidden />
            Nueva noticia
          </Link>
        }
      />
      <AdminPressTableClient
        secret={secret}
        items={rows.map((r) => ({
          ...r,
          publishedAt: r.publishedAt.toISOString(),
          updatedAt: r.updatedAt.toISOString(),
          countryLabel: countryLabel(r.country),
        }))}
        showRegion={region === null}
      />
    </AdminShell>
  );
}
