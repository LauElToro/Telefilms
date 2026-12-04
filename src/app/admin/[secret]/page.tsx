import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Clapperboard,
  FilePen,
  GalleryHorizontalEnd,
  Globe,
  Mail,
  Newspaper,
  Plus,
  Ticket,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { requireAdminOrRedirect } from '@/lib/requireAdmin';
import { getAdminSessionUser } from '@/lib/adminSession';
import {
  canAccessModule,
  canMutateCanonical,
  contentRegionForUser,
  newsletterScopeWhere,
} from '@/lib/adminAuth';
import { getPrisma } from '@/lib/prisma';
import AdminShell, { scopeLabel } from '@/components/admin/AdminShell';
import DashboardClient from '@/components/admin/DashboardClient';
import { Badge, Card, EmptyState, Notice, PageHeader, StatCard, ui } from '@/components/admin/ui';

type Props = { params: Promise<{ secret: string }> };

const nf = new Intl.NumberFormat('es-AR');

function greeting(): string {
  const h = Number(
    new Intl.DateTimeFormat('es-AR', { hour: 'numeric', hour12: false, timeZone: 'America/Argentina/Buenos_Aires' }).format(
      new Date(),
    ),
  );
  if (h < 12) return 'Buenos días';
  if (h < 20) return 'Buenas tardes';
  return 'Buenas noches';
}

export default async function AdminDashboardPage({ params }: Props) {
  const { secret } = await params;
  if (!isAdminPathSecretValid(secret)) notFound();
  await requireAdminOrRedirect(secret);

  const b = `/admin/${secret}`;
  const user = await getAdminSessionUser();
  const prisma = getPrisma();
  const region = user ? contentRegionForUser(user) : null;
  const can = (m: Parameters<typeof canAccessModule>[1]) => !!user && canAccessModule(user, m);
  const filmWhere = region ? { region } : {};
  const weekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);

  const [filmsTotal, filmsPublished, filmsInBanner, pressTotal, pressPublished, leadsTotal, leadsWeek, recent] =
    prisma && user
      ? await Promise.all([
          can('films') ? prisma.film.count({ where: filmWhere }) : 0,
          can('films') ? prisma.film.count({ where: { ...filmWhere, published: true } }) : 0,
          can('films') ? prisma.film.count({ where: { ...filmWhere, bannerOrder: { not: null } } }) : 0,
          can('press') ? prisma.pressArticle.count({ where: filmWhere }) : 0,
          can('press') ? prisma.pressArticle.count({ where: { ...filmWhere, published: true } }) : 0,
          can('newsletter') ? prisma.newsletterLead.count({ where: newsletterScopeWhere(user) }) : 0,
          can('newsletter')
            ? prisma.newsletterLead.count({ where: { AND: [newsletterScopeWhere(user), { createdAt: { gte: weekAgo } }] } })
            : 0,
          can('films')
            ? prisma.film.findMany({
                where: filmWhere,
                orderBy: { updatedAt: 'desc' },
                take: 6,
                select: { id: true, title: true, year: true, thumbnailUrl: true, published: true, updatedAt: true },
              })
            : [],
        ])
      : [0, 0, 0, 0, 0, 0, 0, []];

  const drafts = filmsTotal - filmsPublished;

  const actions: { href: string; label: string; desc: string; icon: LucideIcon; show: boolean }[] = [
    { href: `${b}/films/new`, label: 'Nueva película', desc: 'Ficha, reparto, tráiler', icon: Plus, show: can('films') },
    { href: `${b}/cinemas`, label: 'Cines', desc: 'Dónde comprar entradas', icon: Ticket, show: !!user },
    {
      href: `${b}/films/banners`,
      label: 'Banners de portada',
      desc: 'Orden del carrusel',
      icon: GalleryHorizontalEnd,
      show: can('home') && !!user && canMutateCanonical(user),
    },
    { href: `${b}/press/new`, label: 'Nueva noticia', desc: 'Prensa y novedades', icon: Newspaper, show: can('press') },
    { href: `${b}/site`, label: 'Sitio web', desc: 'Redes y textos legales', icon: Globe, show: can('site') },
    { href: `${b}/newsletter`, label: 'Newsletter', desc: 'Contactos y exportar', icon: Mail, show: can('newsletter') },
    {
      href: `${b}/users`,
      label: 'Usuarios',
      desc: 'Cuentas y permisos',
      icon: Users,
      show: !!user && (user.scope !== 'COUNTRY' || can('users')),
    },
  ];

  return (
    <AdminShell secret={secret}>
      <PageHeader
        eyebrow={user ? <Badge tone="accent">{scopeLabel(user)}</Badge> : null}
        title={`${greeting()}${user ? `, ${user.username}` : ''}`}
        subtitle="Este es el estado del catálogo y del sitio. Desde acá llegás rápido a lo que más usás."
        actions={
          can('films') ? (
            <Link href={`${b}/films/new`} className={ui.btnPrimary}>
              <Plus className="h-4 w-4" aria-hidden />
              Nueva película
            </Link>
          ) : null
        }
      />

      {can('films') && drafts > 0 ? (
        <div className="mb-6">
          <Notice
            icon={FilePen}
            title={`${nf.format(drafts)} ${drafts === 1 ? 'película está' : 'películas están'} sin publicar`}
            action={
              <Link href={`${b}/films?estado=borrador`} className={ui.btnSecondary}>
                Revisar borradores
              </Link>
            }
          >
            No se ven en la web hasta que las publiques.
          </Notice>
        </div>
      ) : null}

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {can('films') ? (
          <StatCard
            label="Películas publicadas"
            value={nf.format(filmsPublished)}
            hint={`de ${nf.format(filmsTotal)} en catálogo`}
            icon={Clapperboard}
            tone="accent"
          />
        ) : null}
        {can('films') ? (
          <StatCard
            label="En banner de portada"
            value={nf.format(filmsInBanner)}
            hint="películas en el carrusel"
            icon={GalleryHorizontalEnd}
          />
        ) : null}
        {can('press') ? (
          <StatCard
            label="Noticias publicadas"
            value={nf.format(pressPublished)}
            hint={`de ${nf.format(pressTotal)} en total`}
            icon={Newspaper}
          />
        ) : null}
        {can('newsletter') ? (
          <StatCard
            label="Contactos newsletter"
            value={nf.format(leadsTotal)}
            hint={
              leadsWeek && leadsWeek < leadsTotal
                ? `+${nf.format(leadsWeek)} esta semana`
                : leadsWeek
                  ? 'suscriptos en total'
                  : 'sin altas esta semana'
            }
            icon={Mail}
            tone={leadsWeek && leadsWeek < leadsTotal ? 'ok' : 'neutral'}
          />
        ) : null}
      </div>

      <div className="mb-8 grid items-start gap-5 lg:grid-cols-12">
        <Card title="Accesos rápidos" className="lg:col-span-5">
          <div className="grid grid-cols-2 gap-2.5">
            {actions
              .filter((a) => a.show)
              .map((a) => {
                const Icon = a.icon;
                return (
                  <Link
                    key={a.href}
                    href={a.href}
                    className="group flex flex-col gap-3 rounded-[14px] border border-adm-line bg-adm-raised/50 p-3.5 transition-colors hover:border-adm-accent/40 hover:bg-adm-accent/6"
                  >
                    <span className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[10px] bg-adm-card text-adm-accent-fg ring-1 ring-adm-line group-hover:ring-adm-accent/40">
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <span>
                      <span className="block text-[13px] font-bold text-adm-fg">{a.label}</span>
                      <span className="block text-xs text-adm-muted">{a.desc}</span>
                    </span>
                  </Link>
                );
              })}
          </div>
        </Card>

        {can('films') ? (
          <Card
            title="Editadas recientemente"
            className="lg:col-span-7"
            bodyClassName="px-2 pb-2 pt-3"
            actions={
              <Link href={`${b}/films`} className={`${ui.btnGhost} ${ui.btnSm}`}>
                Ver todas
              </Link>
            }
          >
            {recent.length === 0 ? (
              <EmptyState
                icon={Clapperboard}
                title="Todavía no hay películas"
                description="Cargá la primera y aparece acá."
                className="m-3"
              />
            ) : (
              <ul>
                {recent.map((f) => (
                  <li key={f.id}>
                    <Link
                      href={`${b}/films/${f.id}/edit`}
                      className="flex items-center gap-3 rounded-[12px] px-3 py-2.5 transition-colors hover:bg-adm-raised"
                    >
                      {f.thumbnailUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={f.thumbnailUrl}
                          alt=""
                          className="h-12 w-8 shrink-0 rounded-[6px] border border-adm-line object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <span className="h-12 w-8 shrink-0 rounded-[6px] bg-adm-raised" />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13.5px] font-bold text-adm-fg">{f.title}</span>
                        <span className="block text-xs text-adm-muted">
                          {f.year} · editada{' '}
                          {new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short' }).format(f.updatedAt)}
                        </span>
                      </span>
                      <Badge tone={f.published ? 'ok' : 'warn'} dot>
                        {f.published ? 'Publicada' : 'Borrador'}
                      </Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        ) : null}
      </div>

      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold tracking-[-0.02em] text-adm-fg">Tráfico del sitio</h2>
          <p className="text-[13px] text-adm-muted">Últimos 7 días, todo el sitio público.</p>
        </div>
      </div>
      <DashboardClient secret={secret} />
    </AdminShell>
  );
}
