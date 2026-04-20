import { notFound, redirect } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { isAdminAuthenticated } from '@/lib/adminSession';
import LoginForm from '@/components/admin/LoginForm';

type Props = { params: Promise<{ secret: string }> };

export default async function AdminLoginPage({ params }: Props) {
  const { secret } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  if (await isAdminAuthenticated()) {
    redirect(`/admin/${secret}`);
  }
  return <LoginForm secret={secret} />;
}
