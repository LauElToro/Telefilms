import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import { getAdminSessionUser } from '@/lib/adminSession';
import { countryOptionsForUser, ownCountryOption } from '@/lib/adminFilmViewer';
import AdminShell from '@/components/admin/AdminShell';
import PressEditorClient from '@/components/admin/PressEditorClient';

type Props = { params: Promise<{ secret: string; id: string }> };

export default async function EditPressPage({ params }: Props) {
  const { secret, id } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);
  const user = await getAdminSessionUser();

  return (
    <AdminShell secret={secret}>
      <PressEditorClient
        secret={secret}
        articleId={id}
        countryChoices={countryOptionsForUser(user)}
        ownCountry={ownCountryOption(user)}
      />
    </AdminShell>
  );
}
