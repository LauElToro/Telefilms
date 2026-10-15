import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { ADMIN_THEME_COOKIE } from '@/components/admin/adminTheme';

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
  const theme = (await cookies()).get(ADMIN_THEME_COOKIE)?.value === 'light' ? 'light' : 'dark';
  return (
    <div data-role="admin-shell" data-admin-theme={theme} className="min-h-screen antialiased">
      {children}
    </div>
  );
}
