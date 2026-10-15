import { notFound, redirect } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { isAdminAuthenticated } from '@/lib/adminSession';
import { getPrisma } from '@/lib/prisma';
import LoginForm from '@/components/admin/LoginForm';

type Props = { params: Promise<{ secret: string }> };

async function loadPosters(): Promise<string[]> {
  const prisma = getPrisma();
  if (!prisma) return [];
  try {
    const rows = await prisma.film.findMany({
      where: { published: true, thumbnailUrl: { not: '' } },
      orderBy: { year: 'desc' },
      take: 12,
      select: { thumbnailUrl: true },
    });
    return rows.map((r) => r.thumbnailUrl);
  } catch {
    return [];
  }
}

export default async function AdminLoginPage({ params }: Props) {
  const { secret } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  if (await isAdminAuthenticated()) {
    redirect(`/admin/${secret}`);
  }
  return <LoginForm secret={secret} posters={await loadPosters()} />;
}
