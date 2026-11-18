'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, Notice, PageHeader, cx, ui } from '@/components/admin/ui';
import { META_REVIEW } from '@/lib/meta/reviewCopy';

type Asset = { id: string; name: string; category?: string };

type Connection = {
  connected: boolean;
  businessId: string;
  businessName: string;
  adAccountId: string;
  adAccountName: string;
  pixelId: string;
  pixelName: string;
  pageId: string;
  pageName: string;
  pageCategory: string;
  catalogId: string;
  catalogName: string;
  tokenExpiresAt: string | null;
  tokenType: string;
  connectedFbUser: string;
  scopes: string;
  lastSyncAt: string | null;
  lastSyncSummary: string;
};

type View = {
  country: string;
  countries: { code: string; label: string }[];
  configured: boolean;
  redirectUri: string;
  connection: Connection | null;
  assets: {
    businesses: Asset[];
    adAccounts: Asset[];
    pixels: Asset[];
    pages: Asset[];
    catalogs: Asset[];
  } | null;
  assetError?: string;
};

type Report = {
  summary: string;
  unmatched: string[];
  unmatchedCount: number;
};

type Draft = {
  businessId: string;
  adAccountId: string;
  pixelId: string;
  pageId: string;
  catalogId: string;
};

const EMPTY_DRAFT: Draft = { businessId: '', adAccountId: '', pixelId: '', pageId: '', catalogId: '' };

function draftFrom(connection: Connection | null): Draft {
  if (!connection) return EMPTY_DRAFT;
  return {
    businessId: connection.businessId,
    adAccountId: connection.adAccountId,
    pixelId: connection.pixelId,
    pageId: connection.pageId,
    catalogId: connection.catalogId,
  };
}

function formatWhen(iso: string | null): string {
  if (!iso) return 'sin vencimiento';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'sin vencimiento';
  return new Intl.DateTimeFormat('es-AR', { dateStyle: 'medium' }).format(date);
}

export default function MetaConnectClient({ secret }: { secret: string }) {
  const params = useSearchParams();
  const initialCountry = params.get('country') ?? '';
  const [view, setView] = useState<View | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [catalogName, setCatalogName] = useState('');
  const [confirmName, setConfirmName] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState(params.get('meta_error') ?? '');
  const [notice, setNotice] = useState(params.get('connected') === '1' ? 'Meta quedó conectado para este país.' : '');
  const [report, setReport] = useState<Report | null>(null);

  const apply = useCallback((data: View & { report?: Report }) => {
    setView(data);
    setDraft(draftFrom(data.connection));
    setCatalogName(data.connection?.catalogName || '');
    if (data.report) setReport(data.report);
  }, []);

  const load = useCallback(
    async (country: string, businessId = '') => {
      const qs = new URLSearchParams();
      if (country) qs.set('country', country);
      if (businessId) qs.set('businessId', businessId);
      const res = await fetch(`/api/admin/${secret}/meta?${qs}`, { credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo cargar Meta.');
      return data as View;
    },
    [secret],
  );

  useEffect(() => {
    let cancelled = false;
    load(initialCountry)
      .then((data) => {
        if (!cancelled) apply(data);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [apply, initialCountry, load]);

  const pageCategory = useMemo(() => {
    const fromList = view?.assets?.pages.find((page) => page.id === draft.pageId)?.category;
    return fromList || (draft.pageId === view?.connection?.pageId ? view?.connection?.pageCategory : '') || '';
  }, [draft.pageId, view]);

  async function run(action: string, extra: Record<string, string> = {}, key = action) {
    if (!view) return;
    setBusy(key);
    setError('');
    setNotice('');
    try {
      const res = await fetch(`/api/admin/${secret}/meta`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, country: view.country, ...extra }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo completar.');
      apply(data);
      if (action === 'save') setNotice('Selección guardada.');
      if (action === 'create_catalog') setNotice('Catálogo creado.');
      if (action === 'rename_catalog') setNotice('Catálogo renombrado.');
      if (action === 'delete_catalog') {
        setNotice('Catálogo eliminado en Meta.');
        setConfirmName('');
      }
      if (action === 'disconnect') setNotice('Se desconectó Meta y se borró el token de este país.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo completar.');
    } finally {
      setBusy('');
    }
  }

  async function connect() {
    if (!view) return;
    setBusy('connect');
    setError('');
    try {
      const res = await fetch(`/api/admin/${secret}/meta/start`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country: view.country }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || 'No se pudo abrir Meta.');
      window.location.href = data.url as string;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo abrir Meta.');
      setBusy('');
    }
  }

  async function changeCountry(country: string) {
    setBusy('load');
    setError('');
    setReport(null);
    try {
      apply(await load(country));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cambiar de país.');
    } finally {
      setBusy('');
    }
  }

  async function changeBusiness(businessId: string) {
    if (!view) return;
    setDraft({ ...EMPTY_DRAFT, businessId });
    setBusy('assets');
    setError('');
    try {
      const data = await load(view.country, businessId);
      setView((current) => (current ? { ...current, assets: data.assets, assetError: data.assetError } : data));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron leer los activos.');
    } finally {
      setBusy('');
    }
  }

  const connection = view?.connection;
  const expiresSoon =
    connection?.tokenExpiresAt &&
    new Date(connection.tokenExpiresAt).getTime() - Date.now() < 14 * 24 * 60 * 60 * 1000;

  return (
    <>
      <PageHeader
        title="Meta"
        subtitle="Cada país conecta su negocio, elige cuenta publicitaria, píxel y página, y sincroniza el catálogo. Las campañas se arman en el Administrador de anuncios."
      />

      {error ? (
        <div className="mb-4">
          <Notice tone="danger" title="No se pudo completar">
            {error}
          </Notice>
        </div>
      ) : null}
      {notice ? (
        <div className="mb-4">
          <Notice tone="ok" title={notice} />
        </div>
      ) : null}
      {view && !view.configured ? (
        <div className="mb-4">
          <Notice tone="warn" title="Falta el secreto de la app">
            Cargá META_APP_SECRET, y si ya existe la configuración de login, META_LOGIN_CONFIG_ID. El id de la app es 1433145635598816.
          </Notice>
        </div>
      ) : null}

      <div className="space-y-4">
        <Card title="País" description="Un usuario de país solo ve el suyo. Regional y superadmin eligen.">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="block min-w-[220px]">
              <span className={ui.label}>País</span>
              <select
                className={cx(ui.select, 'mt-1.5')}
                value={view?.country ?? ''}
                disabled={!view || !!busy}
                onChange={(event) => void changeCountry(event.target.value)}
              >
                {(view?.countries ?? []).map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.label}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className={ui.btnPrimary} disabled={!view || !!busy} onClick={() => void connect()}>
              {busy === 'connect' ? 'Abriendo Meta…' : connection ? 'Reconectar' : 'Conectar con Meta'}
            </button>
            {connection ? (
              <button
                type="button"
                className={ui.btnDanger}
                disabled={!!busy}
                onClick={() => {
                  if (window.confirm('Se borra el token y la selección guardada de este país.')) {
                    void run('disconnect');
                  }
                }}
              >
                Desconectar
              </button>
            ) : null}
          </div>
          {connection ? (
            <p className={cx(ui.hint, 'mt-3')}>
              Conectado como {connection.connectedFbUser || 'usuario de Meta'} · token {connection.tokenType === 'system_user' ? 'de sistema' : 'de usuario'} · vence {formatWhen(connection.tokenExpiresAt)}
              {connection.scopes ? ` · permisos: ${connection.scopes}` : ''}
            </p>
          ) : (
            <p className={cx(ui.hint, 'mt-3')}>
              Hasta que Meta apruebe la app, solo puede conectar un administrador, desarrollador o tester de Diamond Films LATAM.
            </p>
          )}
          {expiresSoon ? (
            <div className="mt-3">
              <Notice tone="warn" title="El token vence pronto">
                Reconectá antes de esa fecha para seguir exportando el catálogo.
              </Notice>
            </div>
          ) : null}
          {view?.redirectUri ? <p className={cx(ui.hint, 'mt-2')}>Redirect de este dominio: {view.redirectUri}</p> : null}
        </Card>

        <Card
          title="Activos del negocio"
          description="Cuenta publicitaria y píxel quedan asociados a este país. La página se lista porque Meta la pide junto con el permiso del negocio; mostramos nombre y categoría."
        >
          {view?.assetError ? (
            <div className="mb-3">
              <Notice tone="warn" title="No se leyeron los activos">
                {view.assetError}
              </Notice>
            </div>
          ) : null}
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Negocio" value={draft.businessId} disabled={!connection || !!busy} onChange={(value) => void changeBusiness(value)} options={view?.assets?.businesses ?? []} />
            <Field label="Cuenta publicitaria" value={draft.adAccountId} disabled={!connection || !draft.businessId || !!busy} onChange={(value) => setDraft((d) => ({ ...d, adAccountId: value }))} options={view?.assets?.adAccounts ?? []} />
            <Field label="Píxel" value={draft.pixelId} disabled={!connection || !draft.businessId || !!busy} onChange={(value) => setDraft((d) => ({ ...d, pixelId: value }))} options={view?.assets?.pixels ?? []} />
            <Field label="Página" value={draft.pageId} disabled={!connection || !draft.businessId || !!busy} onChange={(value) => setDraft((d) => ({ ...d, pageId: value }))} options={view?.assets?.pages ?? []} />
          </div>
          {draft.pageId ? <p className={cx(ui.hint, 'mt-2')}>Categoría de la página: {pageCategory || 'sin categoría'}</p> : null}
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <Field
              label="Catálogo existente"
              value={draft.catalogId}
              disabled={!connection || !draft.businessId || !!busy}
              onChange={(value) => {
                const found = view?.assets?.catalogs.find((item) => item.id === value);
                setDraft((d) => ({ ...d, catalogId: value }));
                if (found) setCatalogName(found.name);
              }}
              options={view?.assets?.catalogs ?? []}
            />
          </div>
          <button
            type="button"
            className={cx(ui.btnSecondary, 'mt-3')}
            disabled={!connection || !!busy}
            onClick={() => void run('save', draft, 'save')}
          >
            {busy === 'save' ? 'Guardando…' : 'Guardar selección'}
          </button>
        </Card>

        <Card
          title="Catálogo"
          description="Crear, renombrar y borrar son las tres acciones que Meta pide ver en la revisión. Exportar publica películas y noticias. Importar actualiza fichas cuyo id coincide y no crea fichas nuevas."
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
            <label className="block min-w-0 flex-1">
              <span className={ui.label}>Nombre del catálogo</span>
              <input
                className={cx(ui.input, 'mt-1.5')}
                value={catalogName}
                disabled={!connection || !!busy}
                onChange={(event) => setCatalogName(event.target.value)}
                placeholder={view ? `Diamond Films ${view.countries.find((c) => c.code === view.country)?.label ?? view.country}` : ''}
              />
            </label>
            <button type="button" className={ui.btnPrimary} disabled={!connection || !draft.businessId || !!busy} onClick={() => void run('create_catalog', { name: catalogName }, 'create_catalog')}>
              {busy === 'create_catalog' ? 'Creando…' : 'Crear catálogo'}
            </button>
            <button type="button" className={ui.btnSecondary} disabled={!connection || !connection.catalogId || !!busy} onClick={() => void run('rename_catalog', { name: catalogName }, 'rename_catalog')}>
              {busy === 'rename_catalog' ? 'Renombrando…' : 'Renombrar'}
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className={ui.btnPrimary} disabled={!connection?.catalogId || !!busy} onClick={() => void run('export')}>
              {busy === 'export' ? 'Exportando…' : 'Exportar películas y noticias'}
            </button>
            <button type="button" className={ui.btnSecondary} disabled={!connection?.catalogId || !!busy} onClick={() => void run('import')}>
              {busy === 'import' ? 'Importando…' : 'Importar desde Meta'}
            </button>
          </div>
          <p className={cx(ui.hint, 'mt-3')}>
            El precio que viaja a Meta es 0,01 USD porque el catálogo de comercio exige un precio. No es un precio de venta. Los enlaces usan el dominio de esta pantalla: producción diamondfilms.com o prueba diamond-films.netlify.app.
          </p>
          {connection?.catalogId ? (
            <div className="mt-4 rounded-[14px] border border-adm-danger/30 p-3">
              <p className={ui.label}>Eliminar catálogo en Meta</p>
              <p className={cx(ui.hint, 'mt-1')}>Escribí el nombre guardado «{connection.catalogName}» para confirmar.</p>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input className={ui.input} value={confirmName} onChange={(event) => setConfirmName(event.target.value)} placeholder={connection.catalogName} />
                <button type="button" className={ui.btnDanger} disabled={!!busy || confirmName.trim() !== connection.catalogName.trim()} onClick={() => void run('delete_catalog', { confirmName }, 'delete_catalog')}>
                  {busy === 'delete_catalog' ? 'Eliminando…' : 'Eliminar catálogo'}
                </button>
              </div>
            </div>
          ) : null}
          {connection?.lastSyncSummary ? (
            <p className={cx(ui.hint, 'mt-3')}>
              Última sincronización{connection.lastSyncAt ? ` (${formatWhen(connection.lastSyncAt)})` : ''}: {connection.lastSyncSummary}
            </p>
          ) : null}
          {report ? (
            <div className="mt-3">
              <Notice tone="ok" title="Resultado">
                <p>{report.summary}</p>
                {report.unmatchedCount > 0 ? (
                  <p className="mt-1">
                    Sin coincidencia ({report.unmatchedCount}): {report.unmatched.join(', ')}
                    {report.unmatchedCount > report.unmatched.length ? '…' : ''}
                  </p>
                ) : null}
              </Notice>
            </div>
          ) : null}
        </Card>

        <Card title="Guión para la revisión" description="Video de 2 a 3 minutos, grabado con un usuario que sea administrador de la app, mientras la app sigue en desarrollo.">
          <p className={cx(ui.hint, 'mb-3')}>{META_REVIEW.useCase}</p>
          <ol className="list-decimal space-y-1 pl-5 text-[13px] text-adm-muted">
            {META_REVIEW.shots.map((shot) => (
              <li key={shot}>{shot}</li>
            ))}
          </ol>
          <ul className="mt-3 space-y-2 text-[13px] text-adm-muted">
            {Object.entries(META_REVIEW.permissions).map(([key, text]) => (
              <li key={key}>
                <span className="font-bold text-adm-fg">{key}.</span> {text}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

function Field({
  label,
  value,
  options,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  options: Asset[];
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  const missing = value && !options.some((option) => option.id === value);
  return (
    <label className="block">
      <span className={ui.label}>{label}</span>
      <select className={cx(ui.select, 'mt-1.5')} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>
        <option value="">Sin elegir</option>
        {missing ? <option value={value}>{value}</option> : null}
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
            {option.category ? ` · ${option.category}` : ''} ({option.id})
          </option>
        ))}
      </select>
    </label>
  );
}
