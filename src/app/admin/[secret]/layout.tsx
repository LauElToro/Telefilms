import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';

export const runtime = 'nodejs';

type Props = {
  children: React.ReactNode;
  params: Promise<{ secret: string }>;
};

export default async function AdminSecretLayout({ children, params }: Props) {
  const { secret } = await params;
  if (!isAdminPathSecretValid(secret)) {
    notFound();
  }
  return (
    <div data-role="admin-shell" className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
      {children}
    </div>
  );
}
