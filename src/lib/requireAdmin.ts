import { redirect } from 'next/navigation';
import { isAdminAuthenticated } from '@/lib/adminSession';

export async function requireAdminOrRedirect(secret: string) {
  if (!(await isAdminAuthenticated())) {
    redirect(`/admin/${secret}/login`);
  }
}
