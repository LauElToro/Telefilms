import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import { getPrisma } from '@/lib/prisma';
import { getAdminSessionUser } from '@/lib/adminSession';
import { contentRegionForUser } from '@/lib/adminAuth';
import AdminNav from '@/components/admin/AdminNav';
import AdminPressTableClient from '@/components/admin/AdminPressTableClient';

type Props = { params: Promise<{ secret: string }> };

export default async function AdminPressPage({ params }: Props) {
  const { secret } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);

  const prisma = getPrisma();
  if (!prisma) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <AdminNav secret={secret} />
        <p className="mt-4 text-amber-200">
          Configura <code className="text-white">DATABASE_URL</code> y ejecuta{' '}
          <code className="text-white">npx prisma db push</code>.
        </p>
      </div>
    );
  }

  const user = await getAdminSessionUser();
  const region = user ? contentRegionForUser(user) : null;
  const rows = await prisma.pressArticle.findMany({
    where: region ? { region } : {},
    select: {
      id: true,
      title: true,
      titleEn: true,
      category: true,
      categoryEn: true,
      author: true,
      published: true,
      publishedAt: true,
    },
    orderBy: { publishedAt: 'desc' },
  });

  const items = rows.map((r) => ({
    ...r,
    publishedAt: r.publishedAt.toISOString(),
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <AdminNav secret={secret} />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-white">Prensa</h1>
        <Link
          href={`/admin/${secret}/press/new`}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
        >
          Nueva publicación
        </Link>
      </div>

      <AdminPressTableClient secret={secret} items={items} />
    </div>
  );
}
