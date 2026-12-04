import { notFound } from 'next/navigation';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import { getAdminSessionUser } from '@/lib/adminSession';
import { countryChoicesForUser } from '@/lib/adminAuth';
import { readCountryCinemas } from '@/lib/cms/cinemas';
import { countryLabel } from '@/lib/countries';
import AdminShell from '@/components/admin/AdminShell';
import CinemasClient from '@/components/admin/CinemasClient';
import { EmptyState, PageHeader } from '@/components/admin/ui';
import { Ticket } from 'lucide-react';

type Props = { params: Promise<{ secret: string }> };

export default async function AdminCinemasPage({ params }: Props) {
  const { secret } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);

  const user = await getAdminSessionUser();
  const countries = user ? countryChoicesForUser(user).map((code) => ({ code, label: countryLabel(code) })) : [];
  if (!user || !countries.length) {
    return (
      <AdminShell secret={secret}>
        <PageHeader title="Cines" />
        <EmptyState icon={Ticket} title="Sin país asignado" description="Esta cuenta no tiene un país para cargar cines." />
      </AdminShell>
    );
  }

  const state = await readCountryCinemas(countries[0]!.code);

  return (
    <AdminShell secret={secret}>
      <CinemasClient
        secret={secret}
        countries={countries}
        initialCountry={state.country}
        initialCinemas={state.cinemas}
        initialDefaults={state.defaults}
        initialCustomized={state.customized}
      />
    </AdminShell>
  );
}
