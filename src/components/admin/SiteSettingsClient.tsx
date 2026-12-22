'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, FileText, Info, Loader2, Save, Share2, ShieldCheck, Undo2, UsersRound, type LucideIcon } from 'lucide-react';
import AdminVideoUrlOrUpload from '@/components/admin/AdminVideoUrlOrUpload';
import PressRichBodyEditor from '@/components/admin/PressRichBodyEditor';
import { Card, Field, Notice, PageHeader, Segmented, cx, ui } from '@/components/admin/ui';
import { COUNTRY_LABELS, countriesForRegion, regionForCountry, type ContentRegion, type CountryCode } from '@/lib/countries';
import { resolveSocialLinks, socialForCountry } from '@/lib/socialByCountry';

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

function officialSocial(key: string | null): Record<SocialKey, string> {
  const raw = socialForCountry(key);
  return Object.fromEntries(SOCIAL_KEYS.map((k) => [k, raw[k] ?? ''])) as Record<SocialKey, string>;
}

function regionalSettingsKey(key: string): string {
  return regionForCountry(key) === 'EU' ? '_EU' : '_LATAM';
}

function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} y ${names[names.length - 1]}`;
}

type Row = {
  country: string;
  aboutBody?: string;
  aboutVideoUrl?: string;
  socialJson?: string;
  termsOfUseText: string;
  termsOfUseTextEn: string;
  privacyPolicyText: string;
  privacyPolicyTextEn: string;
};

type Props = { secret: string };

type Section = 'redes' | 'nosotros' | 'terminos' | 'privacidad';

const SECTIONS: { id: Section; label: string; icon: LucideIcon }[] = [
  { id: 'redes', label: 'Redes sociales', icon: Share2 },
  { id: 'nosotros', label: '¿Quiénes somos?', icon: UsersRound },
  { id: 'terminos', label: 'Aviso legal', icon: FileText },
  { id: 'privacidad', label: 'Privacidad', icon: ShieldCheck },
];

export default function SiteSettingsClient({ secret }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [section, setSection] = useState<Section>('redes');
  const [legalLang, setLegalLang] = useState<'es' | 'en'>('es');
  const [error, setError] = useState<string | null>(null);

  const [keys, setKeys] = useState<string[]>([]);
  const [settingsKey, setSettingsKey] = useState<string | null>(null);
  const [inherited, setInherited] = useState<Row | null>(null);
  const [socialByKey, setSocialByKey] = useState<Record<string, string>>({});

  const [aboutBody, setAboutBody] = useState('');
  const [aboutVideoUrl, setAboutVideoUrl] = useState('');
  const [social, setSocial] = useState<Record<SocialKey, string>>(parseSocial());
  const [termsOfUseText, setTermsOfUseText] = useState('');
  const [termsOfUseTextEn, setTermsOfUseTextEn] = useState('');
  const [privacyPolicyText, setPrivacyPolicyText] = useState('');
  const [privacyPolicyTextEn, setPrivacyPolicyTextEn] = useState('');
  const baseline = useRef<Row | null>(null);

  function applyRow(item: Row) {
    setAboutBody(item.aboutBody ?? '');
    setAboutVideoUrl(item.aboutVideoUrl ?? '');
    setSocial(parseSocial(item.socialJson));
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
        const j = (await res.json()) as {
          item: Row;
          inherited: Row | null;
          key: string;
          keys: string[];
          socialByKey?: Record<string, string>;
        };
        if (cancelled) return;
        setError(null);
        baseline.current = j.item;
        setInherited(j.inherited);
        setSocialByKey(j.socialByKey ?? {});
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
      (b.aboutBody ?? '') !== aboutBody ||
      (b.aboutVideoUrl ?? '') !== aboutVideoUrl ||
      (b.termsOfUseText ?? '') !== termsOfUseText ||
      (b.termsOfUseTextEn ?? '') !== termsOfUseTextEn ||
      (b.privacyPolicyText ?? '') !== privacyPolicyText ||
      (b.privacyPolicyTextEn ?? '') !== privacyPolicyTextEn ||
      SOCIAL_KEYS.some((k) => baseSocial[k] !== social[k].trim())
    );
  }, [
    aboutBody,
    aboutVideoUrl,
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
  const viewRegion: ContentRegion = settingsKey === '_EU' ? 'EU' : 'LATAM';

  function storedSocial(key: string): Record<SocialKey, string> {
    if (key === settingsKey) {
      return Object.fromEntries(SOCIAL_KEYS.map((k) => [k, social[k].trim()])) as Record<SocialKey, string>;
    }
    return parseSocial(socialByKey[key]);
  }

  function fallbackSocial(key: string): Record<SocialKey, string> {
    if (!key || key.startsWith('_')) return parseSocial();
    const resolved = resolveSocialLinks(key, storedSocial(regionalSettingsKey(key)), {});
    return Object.fromEntries(SOCIAL_KEYS.map((k) => [k, resolved[k] ?? ''])) as Record<SocialKey, string>;
  }

  function publishedSocial(key: string): Record<SocialKey, string> {
    if (!key || key.startsWith('_')) return storedSocial(key);
    const resolved = resolveSocialLinks(key, storedSocial(regionalSettingsKey(key)), storedSocial(key));
    return Object.fromEntries(SOCIAL_KEYS.map((k) => [k, resolved[k] ?? ''])) as Record<SocialKey, string>;
  }

  const countryAccounts = countriesForRegion(viewRegion).map((code) => ({
    code,
    label: COUNTRY_LABELS[code],
    social: publishedSocial(code),
  }));
  const loadedAccounts = countryAccounts.filter((row) => SOCIAL_KEYS.some((k) => row.social[k]));
  const accountsWithoutOwn = countryAccounts
    .filter((row) => !SOCIAL_KEYS.some((k) => officialSocial(row.code)[k] || storedSocial(row.code)[k]))
    .map((row) => row.label);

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
          aboutBody,
          aboutVideoUrl,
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
        if (j.item.socialJson != null) {
          setSocialByKey((prev) => ({ ...prev, [settingsKey]: j.item!.socialJson! }));
        }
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
        subtitle="Redes, «¿Quiénes somos?» y textos legales que se muestran en el sitio."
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
            ? 'La URL que ves es la que ya se publica. Escribí otra solo si este país debe usar un enlace distinto.'
            : 'Cada país usa su cuenta. Los campos de abajo son el respaldo para los que no tienen una propia.'}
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
          {section === 'redes' ? (
            <div className="space-y-6">
              {!isCountryRow ? (
                <Card
                  title="Cuentas cargadas"
                  description={
                    viewRegion === 'EU'
                      ? 'Esta es la cuenta que se ve hoy en España.'
                      : 'Estas son las redes que se ven hoy en el sitio. LATAM no comparte un solo perfil: cada país tiene el suyo.'
                  }
                >
                  {loadedAccounts.length ? (
                    <div className="grid gap-3">
                      {loadedAccounts.map((row) => (
                        <div key={row.code} className={cx(ui.inset, 'p-3.5')}>
                          <button
                            type="button"
                            onClick={() => {
                              if (dirty && !window.confirm('Hay cambios sin guardar. ¿Descartarlos y cambiar?')) return;
                              setSettingsKey(row.code);
                            }}
                            className="text-[14px] font-extrabold text-adm-fg hover:text-adm-accent-fg"
                          >
                            {row.label}
                          </button>
                          <dl className="mt-2.5 grid gap-1.5">
                            {SOCIAL_KEYS.filter((k) => row.social[k]).map((k) => (
                              <div key={k} className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-2">
                                <dt className="text-[12px] font-semibold text-adm-muted">{SOCIAL_LABELS[k]}</dt>
                                <dd className="min-w-0 truncate font-mono text-[12px]">
                                  <a
                                    href={row.social[k]}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-adm-accent-fg hover:underline"
                                  >
                                    {row.social[k]}
                                  </a>
                                </dd>
                              </div>
                            ))}
                          </dl>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-adm-muted">Todavía no hay cuentas cargadas para esta región.</p>
                  )}
                  {accountsWithoutOwn.length ? (
                    <p className={cx(ui.hint, 'mt-4')}>
                      Sin cuenta propia: {joinNames(accountsWithoutOwn)}. Usan el respaldo regional.
                    </p>
                  ) : null}
                </Card>
              ) : null}

              <Card
                title={isCountryRow ? 'Redes sociales' : 'Respaldo regional'}
                description={
                  isCountryRow
                    ? 'Se muestra la cuenta publicada. Cambiala solo si este país debe usar otro enlace.'
                    : accountsWithoutOwn.length
                      ? `${joinNames(accountsWithoutOwn)} usan estos enlaces si no tienen uno propio. Vacío: el ícono no se muestra.`
                      : 'Respaldo para un país de la región que todavía no tenga cuenta propia. Vacío: el ícono no se muestra.'
                }
              >
                <div className="grid gap-4 md:grid-cols-2">
                  {SOCIAL_KEYS.map((k) => {
                    const fallback = settingsKey ? fallbackSocial(settingsKey)[k] : '';
                    const own = social[k];
                    const shown = own.trim() ? own : fallback;
                    const official = settingsKey ? officialSocial(settingsKey)[k] : '';
                    const hint = own.trim()
                      ? 'Enlace propio de este país.'
                      : official
                        ? 'Cuenta oficial. Es la que se ve en el sitio.'
                        : fallback
                          ? `Viene de ${inheritFrom}.`
                          : undefined;
                    return (
                      <Field key={k} label={SOCIAL_LABELS[k]} optional hint={hint}>
                        <input
                          className={cx(ui.input, ui.mono)}
                          value={shown}
                          onChange={(e) => {
                            const next = e.target.value;
                            setSocial((s) => ({
                              ...s,
                              [k]: next.trim() === fallback.trim() ? '' : next,
                            }));
                          }}
                          placeholder="https://…"
                        />
                      </Field>
                    );
                  })}
                </div>
              </Card>
            </div>
          ) : null}

          {section === 'nosotros' ? (
            <div className="space-y-6">
              <Card
                title="Reel institucional"
                description="Se muestra en Sobre nosotros. Subí un MP4 o WebM nuevo cuando actualicen el reel del año."
              >
                <AdminVideoUrlOrUpload
                  secret={secret}
                  blobPrefix="site"
                  label="Vídeo"
                  hint="Archivo MP4 o WebM, o un enlace de YouTube. Si queda vacío, se usa el reel anterior o el de la región."
                  value={aboutVideoUrl}
                  onValueChange={setAboutVideoUrl}
                  setMsg={setMsg}
                />
                {!aboutVideoUrl.trim() && inherited?.aboutVideoUrl ? (
                  <p className={cx(ui.hint, 'mt-3')}>Ahora se está usando el reel de {inheritFrom}.</p>
                ) : null}
              </Card>
              <Card title="¿Quiénes somos?" description="Texto de presentación de la empresa.">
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
            </div>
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
