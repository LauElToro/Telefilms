'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, FileText, Info, Loader2, Mail, Save, Share2, ShieldCheck, Undo2, UsersRound, type LucideIcon } from 'lucide-react';
import PressRichBodyEditor from '@/components/admin/PressRichBodyEditor';
import { Card, Field, Notice, PageHeader, Segmented, cx, ui } from '@/components/admin/ui';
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
  if (key === '_LATAM') return 'LATAM · predeterminado';
  if (key === '_EU') return 'Europa · predeterminado';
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

type Section = 'contacto' | 'redes' | 'nosotros' | 'terminos' | 'privacidad';

const SECTIONS: { id: Section; label: string; icon: LucideIcon }[] = [
  { id: 'contacto', label: 'Contacto', icon: Mail },
  { id: 'redes', label: 'Redes sociales', icon: Share2 },
  { id: 'nosotros', label: 'Quiénes somos', icon: UsersRound },
  { id: 'terminos', label: 'Aviso legal', icon: FileText },
  { id: 'privacidad', label: 'Privacidad', icon: ShieldCheck },
];

export default function SiteSettingsClient({ secret }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [section, setSection] = useState<Section>('contacto');
  const [legalLang, setLegalLang] = useState<'es' | 'en'>('es');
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

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const isCountryRow = Boolean(settingsKey && !settingsKey.startsWith('_'));
  const inheritedSocial = parseSocial(inherited?.socialJson);

  async function save() {
    if (!settingsKey) return;
    setSaving(true);
    setMsg(null);
    setError(null);
    try {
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
        return;
      }
      const j = (await res.json().catch(() => ({}))) as { item?: Row };
      if (j.item) {
        baseline.current = j.item;
        applyRow(j.item);
      }
      setMsg(`Guardado. Los cambios ya se ven en ${keyLabel(settingsKey)}.`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  function resetToBaseline() {
    const b = baseline.current;
    if (!b) return;
    applyRow(b);
    setMsg(null);
    setError(null);
  }

  if (loading && !baseline.current) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-20 animate-pulse rounded-[18px] bg-adm-card" />
        <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
          <div className="h-64 animate-pulse rounded-[18px] bg-adm-card" />
          <div className="h-96 animate-pulse rounded-[18px] bg-adm-card" />
        </div>
      </div>
    );
  }
  if (!baseline.current && error) return <Notice tone="danger" title={error} />;

  const inheritFrom = keyLabel(inherited?.country ?? '_LATAM');

  return (
    <div>
      <PageHeader
        title="Sitio web"
        subtitle="Datos de contacto, redes y textos legales que se muestran en el pie de página."
        actions={
          <>
            <button type="button" onClick={resetToBaseline} disabled={saving || !dirty} className={ui.btnGhost}>
              <Undo2 className="h-4 w-4" />
              Descartar
            </button>
            <button type="button" onClick={() => void save()} disabled={saving || !dirty} className={ui.btnPrimary}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Guardar cambios
            </button>
          </>
        }
      />

      <div className={cx(ui.card, 'mb-6 flex flex-col gap-4 p-4 sm:flex-row sm:items-center')}>
        <div className="min-w-0 flex-1">
          <p className={ui.overline}>Estás editando</p>
          {keys.length > 1 ? (
            <select
              value={settingsKey ?? ''}
              onChange={(e) => {
                if (dirty && !window.confirm('Hay cambios sin guardar. ¿Descartarlos y cambiar?')) return;
                setSettingsKey(e.target.value);
              }}
              disabled={saving || loading}
              className={cx(ui.select, 'mt-1.5 h-10 max-w-xs text-[15px] font-bold')}
              aria-label="País o región a editar"
            >
              {keys.some((k) => k.startsWith('_')) ? (
                <optgroup label="Regional">
                  {keys
                    .filter((k) => k.startsWith('_'))
                    .map((k) => (
                      <option key={k} value={k}>
                        {keyLabel(k)}
                      </option>
                    ))}
                </optgroup>
              ) : null}
              <optgroup label="Países">
                {keys
                  .filter((k) => !k.startsWith('_'))
                  .map((k) => (
                    <option key={k} value={k}>
                      {keyLabel(k)}
                    </option>
                  ))}
              </optgroup>
            </select>
          ) : settingsKey ? (
            <p className="mt-1 text-[17px] font-extrabold text-adm-fg">{keyLabel(settingsKey)}</p>
          ) : null}
        </div>
        <p className="flex max-w-md items-start gap-2 text-[13px] leading-relaxed text-adm-muted">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-adm-accent-fg" />
          {isCountryRow
            ? `Lo que dejes vacío se toma de ${inheritFrom}. Ese valor aparece en gris dentro del campo.`
            : 'Estos valores valen para todos los países de la región que no tengan uno propio.'}
        </p>
        {loading ? <Loader2 className="h-4 w-4 shrink-0 animate-spin text-adm-muted" /> : null}
      </div>

      <div className="mb-5 space-y-3">
        {error ? <Notice tone="danger" title={error} /> : null}
        {msg ? <Notice tone="ok" icon={Check} title={msg} /> : null}
        {dirty ? <Notice tone="warn" title="Hay cambios sin guardar" /> : null}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav className="flex gap-1 overflow-x-auto lg:sticky lg:top-[84px] lg:flex-col" aria-label="Secciones">
          {SECTIONS.map((s) => {
            const Icon = s.icon;
            const on = section === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSection(s.id)}
                aria-current={on ? 'true' : undefined}
                className={cx(
                  'flex h-9 shrink-0 items-center gap-2.5 rounded-[9px] px-3 text-left text-[13.5px] transition-colors',
                  on ? 'bg-adm-accent/12 font-bold text-adm-accent-fg' : 'font-medium text-adm-muted hover:bg-adm-raised hover:text-adm-fg',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {s.label}
              </button>
            );
          })}
        </nav>

        <div className="min-w-0">
          {section === 'contacto' ? (
            <Card title="Contacto" description="Se muestra en «Contactanos» y en el pie de página. La dirección solo aparece si está cargada.">
              <div className="grid gap-5 md:grid-cols-2">
                <Field label="Correo público" htmlFor="site-email" hint="Usá el correo corporativo.">
                  <input
                    id="site-email"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className={ui.input}
                    placeholder={inherited?.contactEmail || 'info@diamondfilms.com'}
                  />
                </Field>
                <Field label="Teléfono" optional htmlFor="site-phone">
                  <input
                    id="site-phone"
                    className={ui.input}
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder={inherited?.contactPhone || '+54 11 0000 0000'}
                  />
                </Field>
                <Field label="Dirección" optional htmlFor="site-address" className="md:col-span-2">
                  <textarea
                    id="site-address"
                    value={contactAddress}
                    onChange={(e) => setContactAddress(e.target.value)}
                    rows={4}
                    className={ui.textarea}
                    placeholder={inherited?.contactAddress || 'Calle y número\nCiudad · Código postal\nPaís'}
                  />
                </Field>
              </div>
            </Card>
          ) : null}

          {section === 'redes' ? (
            <Card
              title="Redes sociales"
              description={
                isCountryRow
                  ? 'Vacío: se usa la cuenta oficial del país o la regional.'
                  : 'Enlaces completos a cada perfil. Vacío: el ícono no se muestra.'
              }
            >
              <div className="grid gap-4 md:grid-cols-2">
                {SOCIAL_KEYS.map((k) => (
                  <Field key={k} label={SOCIAL_LABELS[k]} optional>
                    <input
                      className={cx(ui.input, ui.mono)}
                      value={social[k]}
                      onChange={(e) => setSocial((s) => ({ ...s, [k]: e.target.value }))}
                      placeholder={inheritedSocial[k] || 'https://…'}
                    />
                  </Field>
                ))}
              </div>
            </Card>
          ) : null}

          {section === 'nosotros' ? (
            <Card title="Quiénes somos" description="Texto de presentación de la empresa.">
              <Field label="Texto" optional count={aboutBody.length}>
                <textarea
                  className={ui.textarea}
                  rows={10}
                  value={aboutBody}
                  onChange={(e) => setAboutBody(e.target.value)}
                  placeholder={inherited?.aboutBody || ''}
                />
              </Field>
            </Card>
          ) : null}

          {section === 'terminos' || section === 'privacidad' ? (
            <Card
              title={section === 'terminos' ? 'Aviso legal' : 'Política de privacidad'}
              description="Pegá el documento desde Word o Google Docs: se conservan títulos, negritas, listas y enlaces. Si el inglés queda vacío, /en muestra el español."
              actions={
                <div style={{ display: 'none' }}>
                  <Segmented
                    size="sm"
                    label="Idioma"
                    value={legalLang}
                    onChange={setLegalLang}
                    options={[
                      { value: 'es', label: 'Español' },
                      { value: 'en', label: 'English' },
                    ]}
                  />
                </div>
              }
            >
              {(() => {
                const value =
                  section === 'terminos'
                    ? legalLang === 'es'
                      ? termsOfUseText
                      : termsOfUseTextEn
                    : legalLang === 'es'
                      ? privacyPolicyText
                      : privacyPolicyTextEn;
                const setter =
                  section === 'terminos'
                    ? legalLang === 'es'
                      ? setTermsOfUseText
                      : setTermsOfUseTextEn
                    : legalLang === 'es'
                      ? setPrivacyPolicyText
                      : setPrivacyPolicyTextEn;
                return (
                  <>
                    <p className="mb-2 text-right text-[11px] tabular-nums text-adm-subtle">
                      {value.length.toLocaleString('es-AR')} caracteres
                    </p>
                    <PressRichBodyEditor
                      key={`${section}-${legalLang}-${settingsKey}`}
                      variant="legal"
                      value={value}
                      onChange={setter}
                      placeholder={legalLang === 'es' ? 'Pegá acá el texto en español…' : 'Paste the English text here…'}
                      className="[&_.press-rich-editor]:min-h-[420px]"
                    />
                  </>
                );
              })()}
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
