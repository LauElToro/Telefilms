'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import PressRichBodyEditor from '@/components/admin/PressRichBodyEditor';
import { COUNTRY_LABELS, type CountryCode } from '@/lib/countries';

const SOCIAL_KEYS = ['instagram', 'facebook', 'x', 'youtube', 'tiktok'] as const;
type SocialKey = (typeof SOCIAL_KEYS)[number];
const SOCIAL_LABELS: Record<SocialKey, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  x: 'X (Twitter)',
  youtube: 'YouTube',
  tiktok: 'TikTok',
};

function keyLabel(key: string): string {
  if (key === '_LATAM') return 'LATAM (predeterminado)';
  if (key === '_EU') return 'Europa (predeterminado)';
  return COUNTRY_LABELS[key as CountryCode] ?? key;
}

function parseSocial(raw?: string): Record<SocialKey, string> {
  let s: Record<string, unknown> = {};
  try {
    s = JSON.parse(raw || '{}') as Record<string, unknown>;
  } catch {
    /* json inválido: se trata como vacío */
  }
  return Object.fromEntries(SOCIAL_KEYS.map((k) => [k, String(s[k] ?? '')])) as Record<SocialKey, string>;
}

type Row = {
  country: string;
  contactEmail: string;
  contactPhone?: string;
  contactAddress: string;
  aboutBody?: string;
  socialJson?: string;
  termsOfUseText: string;
  termsOfUseTextEn: string;
  privacyPolicyText: string;
  privacyPolicyTextEn: string;
};

type Props = { secret: string };

type Tab = 'contacto' | 'legal';
type LegalSubTab = 'terminos' | 'politicas';

function LegalRichField({
  label,
  value,
  onChange,
  placeholder,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/30 p-4">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-white">{label}</p>
        <p className="text-xs text-zinc-500">{value.length.toLocaleString()} caracteres</p>
      </div>
      {hint ? <p className="mt-2 text-xs text-zinc-500">{hint}</p> : null}
      <PressRichBodyEditor
        variant="legal"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="mt-3 min-h-[280px]"
      />
    </div>
  );
}

export default function SiteSettingsClient({ secret }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('contacto');
  const [legalSubTab, setLegalSubTab] = useState<LegalSubTab>('terminos');
  const [error, setError] = useState<string | null>(null);

  const [keys, setKeys] = useState<string[]>([]);
  const [settingsKey, setSettingsKey] = useState<string | null>(null);
  const [inherited, setInherited] = useState<Row | null>(null);

  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [aboutBody, setAboutBody] = useState('');
  const [social, setSocial] = useState<Record<SocialKey, string>>(parseSocial());
  const [contactAddress, setContactAddress] = useState('');
  const [termsOfUseText, setTermsOfUseText] = useState('');
  const [termsOfUseTextEn, setTermsOfUseTextEn] = useState('');
  const [privacyPolicyText, setPrivacyPolicyText] = useState('');
  const [privacyPolicyTextEn, setPrivacyPolicyTextEn] = useState('');
  const baseline = useRef<Row | null>(null);

  function applyRow(item: Row) {
    setContactEmail(item.contactEmail ?? '');
    setContactPhone(item.contactPhone ?? '');
    setAboutBody(item.aboutBody ?? '');
    setSocial(parseSocial(item.socialJson));
    setContactAddress(item.contactAddress ?? '');
    setTermsOfUseText(item.termsOfUseText ?? '');
    setTermsOfUseTextEn(item.termsOfUseTextEn ?? '');
    setPrivacyPolicyText(item.privacyPolicyText ?? '');
    setPrivacyPolicyTextEn(item.privacyPolicyTextEn ?? '');
  }

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setMsg(null);
    (async () => {
      try {
        const qs = settingsKey ? `?key=${encodeURIComponent(settingsKey)}` : '';
        const res = await fetch(`/api/admin/${secret}/site${qs}`, { credentials: 'include' });
        if (!res.ok) {
          setError(
            res.status === 403
              ? 'No tenés permiso para editar la configuración del sitio.'
              : 'No se pudo cargar la configuración.',
          );
          return;
        }
        const j = (await res.json()) as { item: Row; inherited: Row | null; key: string; keys: string[] };
        if (cancelled) return;
        setError(null);
        baseline.current = j.item;
        setInherited(j.inherited);
        setKeys(j.keys);
        if (!settingsKey) setSettingsKey(j.key);
        applyRow(j.item);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [secret, settingsKey]);

  const dirty = useMemo(() => {
    if (!baseline.current) return false;
    const b = baseline.current;
    const baseSocial = parseSocial(b.socialJson);
    return (
      (b.contactEmail ?? '') !== contactEmail ||
      (b.contactPhone ?? '') !== contactPhone ||
      (b.aboutBody ?? '') !== aboutBody ||
      (b.contactAddress ?? '') !== contactAddress ||
      (b.termsOfUseText ?? '') !== termsOfUseText ||
      (b.termsOfUseTextEn ?? '') !== termsOfUseTextEn ||
      (b.privacyPolicyText ?? '') !== privacyPolicyText ||
      (b.privacyPolicyTextEn ?? '') !== privacyPolicyTextEn ||
      SOCIAL_KEYS.some((k) => baseSocial[k] !== social[k].trim())
    );
  }, [
    contactEmail,
    contactPhone,
    aboutBody,
    contactAddress,
    privacyPolicyText,
    privacyPolicyTextEn,
    termsOfUseText,
    termsOfUseTextEn,
    social,
  ]);

  const isCountryRow = Boolean(settingsKey && !settingsKey.startsWith('_'));

  async function save() {
    if (!settingsKey) return;
    setSaving(true);
    setMsg(null);
    setError(null);
    const res = await fetch(`/api/admin/${secret}/site`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        key: settingsKey,
        contactEmail,
        contactPhone,
        contactAddress,
        aboutBody,
        social,
        termsOfUseText,
        termsOfUseTextEn,
        privacyPolicyText,
        privacyPolicyTextEn,
      }),
    });
    if (!res.ok) {
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      setError(j.error ?? 'Error al guardar.');
      setSaving(false);
      return;
    }
    const j = (await res.json().catch(() => ({}))) as { item?: Row };
    if (j.item) baseline.current = j.item;
    setMsg('Guardado.');
    router.refresh();
    setSaving(false);
  }

  if (loading && !baseline.current) return <p className="text-zinc-500">Cargando…</p>;
  if (!baseline.current && error) return <p className="text-sm text-red-400">{error}</p>;

  const label = 'mb-1 block text-xs font-medium text-zinc-400';
  const input =
    'w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder:text-zinc-600 shadow-[0_1px_0_0_rgba(255,255,255,0.04)] focus:border-blue-500/60 focus:outline-none focus:ring-2 focus:ring-blue-500/20';
  const card = 'rounded-2xl border border-zinc-800/80 bg-zinc-950/40 p-5 md:p-6';
  const tabBase =
    'rounded-full px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors';
  const tabActive = `${tabBase} bg-white/10 text-white ring-1 ring-white/10`;
  const tabIdle = `${tabBase} text-zinc-400 hover:bg-white/5 hover:text-zinc-200`;
  const subTabBase =
    'rounded-lg px-3 py-1.5 text-xs font-medium tracking-wide transition-colors sm:text-sm';
  const subTabActive = `${subTabBase} bg-zinc-800/90 text-white ring-1 ring-white/10`;
  const subTabIdle = `${subTabBase} text-zinc-500 hover:bg-zinc-800/50 hover:text-zinc-200`;

  function resetToBaseline() {
    const b = baseline.current;
    if (!b) return;
    applyRow(b);
    setMsg('Cambios descartados.');
    setError(null);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-950/30 p-5 md:flex-row md:items-center md:justify-between md:p-6">
        <div>
          <p className="text-sm font-semibold text-white">Configuración del sitio</p>
          <p className="mt-1 text-sm text-zinc-400">
            Editá datos públicos de contacto y los textos legales que se muestran en el footer.
          </p>
          {keys.length > 1 ? (
            <label className="mt-3 flex items-center gap-2 text-sm text-zinc-300">
              <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">Editando</span>
              <select
                value={settingsKey ?? ''}
                onChange={(e) => {
                  if (dirty && !window.confirm('Hay cambios sin guardar. ¿Descartarlos y cambiar?')) return;
                  setSettingsKey(e.target.value);
                }}
                disabled={saving || loading}
                className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-white focus:border-blue-500/60 focus:outline-none"
                aria-label="País o región a editar"
              >
                {keys.map((k) => (
                  <option key={k} value={k}>
                    {keyLabel(k)}
                  </option>
                ))}
              </select>
            </label>
          ) : settingsKey ? (
            <p className="mt-3 text-sm text-zinc-300">Editando: {keyLabel(settingsKey)}</p>
          ) : null}
          {isCountryRow ? (
            <p className="mt-2 text-xs text-zinc-500">
              Los campos vacíos usan el valor de {keyLabel(inherited?.country ?? '_LATAM')}, que se ve como texto gris.
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={tab === 'contacto' ? tabActive : tabIdle}
              onClick={() => setTab('contacto')}
            >
              Contacto
            </button>
            <button
              type="button"
              className={tab === 'legal' ? tabActive : tabIdle}
              onClick={() => setTab('legal')}
            >
              Legal
            </button>
            {dirty ? (
              <span className="ml-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-200">
                Cambios sin guardar
              </span>
            ) : (
              <span className="ml-1 rounded-full border border-emerald-500/15 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-200">
                Todo guardado
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void save()}
            disabled={saving || !dirty}
            className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_40px_-20px_rgba(59,130,246,0.8)] hover:bg-blue-500 disabled:opacity-50"
          >
            {saving ? 'Guardando…' : 'Guardar cambios'}
          </button>
          <button
            type="button"
            onClick={() => resetToBaseline()}
            disabled={saving || !dirty}
            className="rounded-xl border border-zinc-800 bg-transparent px-4 py-2.5 text-sm font-semibold text-zinc-200 hover:bg-zinc-900 disabled:opacity-50"
          >
            Descartar
          </button>
          <button
            type="button"
            onClick={() => router.push(`/admin/${secret}`)}
            className="rounded-xl border border-zinc-800 bg-transparent px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-900"
          >
            Volver
          </button>
        </div>
      </header>

      {error ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-100">
          {error}
        </div>
      ) : null}
      {msg ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-zinc-200">
          {msg}
        </div>
      ) : null}

      {tab === 'contacto' ? (
        <section className={card}>
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-semibold text-white">Contacto</h2>
            <p className="text-sm text-zinc-400">
              El correo se muestra en “Contactanos”. La dirección se muestra solo si está cargada.
            </p>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="site-email" className={label}>
                Correo público
              </label>
              <input
                id="site-email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className={input}
                placeholder={inherited?.contactEmail || 'info@diamondfilms.com'}
              />
              <p className="mt-2 text-xs text-zinc-500">
                Tip: usá el correo corporativo (no contacto@).
              </p>
            </div>
            <div>
              <label className={label}>Teléfono</label>
              <input
                className={input}
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder={inherited?.contactPhone || ''}
              />
            </div>
            <div className="md:col-span-2">
              <label className={label}>Quiénes somos</label>
              <textarea
                className={input}
                rows={4}
                value={aboutBody}
                onChange={(e) => setAboutBody(e.target.value)}
                placeholder={inherited?.aboutBody || ''}
              />
            </div>
            {SOCIAL_KEYS.map((k) => (
              <div key={k}>
                <label className={label}>{SOCIAL_LABELS[k]}</label>
                <input
                  className={input}
                  value={social[k]}
                  onChange={(e) => setSocial((s) => ({ ...s, [k]: e.target.value }))}
                  placeholder={isCountryRow ? 'Vacío: se usa la cuenta oficial del país' : 'https://…'}
                />
              </div>
            ))}
            <div>
              <label htmlFor="site-address" className={label}>
                Dirección física
              </label>
              <textarea
                id="site-address"
                value={contactAddress}
                onChange={(e) => setContactAddress(e.target.value)}
                rows={5}
                className={input}
                placeholder={inherited?.contactAddress || 'Calle y número\nCiudad · Código postal\nPaís'}
              />
            </div>
          </div>
        </section>
      ) : (
        <section className={card}>
          <div className="flex flex-col gap-3">
            <div>
              <h2 className="text-base font-semibold text-white">Legal</h2>
              <p className="text-sm text-zinc-400">
                Copiá el documento completo desde Word o Google Docs y pegá: títulos, negritas, listas y enlaces se
                guardan. En la web se muestra como documento claro (estilo referencia profesional).
              </p>
            </div>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Contenido legal">
              <button
                type="button"
                role="tab"
                aria-selected={legalSubTab === 'terminos'}
                className={legalSubTab === 'terminos' ? subTabActive : subTabIdle}
                onClick={() => setLegalSubTab('terminos')}
              >
                Aviso legal
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={legalSubTab === 'politicas'}
                className={legalSubTab === 'politicas' ? subTabActive : subTabIdle}
                onClick={() => setLegalSubTab('politicas')}
              >
                Políticas
              </button>
            </div>
          </div>

          {legalSubTab === 'terminos' ? (
            <div className="mt-6 grid gap-8 lg:grid-cols-2">
              <LegalRichField
                label="Aviso legal (ES)"
                value={termsOfUseText}
                onChange={setTermsOfUseText}
                placeholder="Pegá aquí los términos en español…"
              />
              <LegalRichField
                label="Terms (EN)"
                value={termsOfUseTextEn}
                onChange={setTermsOfUseTextEn}
                placeholder="Paste English terms here…"
                hint={
                  !termsOfUseTextEn.trim()
                    ? 'Si está vacío, la web en inglés usa el texto en español (fallback).'
                    : undefined
                }
              />
            </div>
          ) : (
            <div className="mt-6 grid gap-8 lg:grid-cols-2">
              <LegalRichField
                label="Privacidad (ES)"
                value={privacyPolicyText}
                onChange={setPrivacyPolicyText}
                placeholder="Pegá aquí la política de privacidad en español…"
              />
              <LegalRichField
                label="Privacy (EN)"
                value={privacyPolicyTextEn}
                onChange={setPrivacyPolicyTextEn}
                placeholder="Paste privacy policy in English…"
                hint={
                  !privacyPolicyTextEn.trim()
                    ? 'Si está vacío, la web en inglés usa el texto en español (fallback).'
                    : undefined
                }
              />
            </div>
          )}
        </section>
      )}

    </div>
  );
}
