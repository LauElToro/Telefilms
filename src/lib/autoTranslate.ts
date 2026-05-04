type TranslateFormat = 'text' | 'html';

function env(name: string): string {
  return (process.env[name] ?? '').trim();
}

function hasTranslateConfigured(): boolean {
  return Boolean(env('TRANSLATE_API_URL'));
}

function buildTranslateUrl(rawUrl: string, token: string): string {
  const u = rawUrl.trim();
  if (!u || !token) return u;
  // Si ya viene con token en query, no lo duplicamos.
  if (/[?&]token=/.test(u)) return u;
  const sep = u.includes('?') ? '&' : '?';
  return `${u}${sep}token=${encodeURIComponent(token)}`;
}

async function translateViaApi(args: {
  q: string;
  source: string;
  target: string;
  format: TranslateFormat;
}): Promise<string> {
  const rawUrl = env('TRANSLATE_API_URL');
  const token = env('TRANSLATE_API_KEY');
  const url = buildTranslateUrl(rawUrl, token);
  if (!url) return args.q;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      q: args.q,
      source: args.source,
      target: args.target,
      format: args.format,
    }),
  });

  if (!res.ok) {
    // Si falla el traductor, no bloqueamos el guardado: devolvemos el original.
    return args.q;
  }

  const j = (await res.json().catch(() => ({}))) as { translatedText?: string };
  const out = typeof j.translatedText === 'string' ? j.translatedText : '';
  return out.trim() ? out : args.q;
}

export async function autoTranslateIfMissing(args: {
  es: string;
  en: string;
  format?: TranslateFormat;
}): Promise<{ es: string; en: string }> {
  const format = args.format ?? 'text';
  const es = (args.es ?? '').trim();
  const en = (args.en ?? '').trim();

  if (!es && !en) return { es: '', en: '' };

  // Sin traductor: no copiar ES→EN (ni EN→ES) para no “contaminar” columnas i18n;
  // la web ya hace fallback en lectura (`pickText` / campos opcionales).
  if (!hasTranslateConfigured()) {
    return {
      es: es || en,
      en: en || '',
    };
  }

  if (es && !en) {
    const translated = await translateViaApi({ q: es, source: 'es', target: 'en', format });
    return { es, en: translated };
  }
  if (en && !es) {
    const translated = await translateViaApi({ q: en, source: 'en', target: 'es', format });
    return { es: translated, en };
  }

  return { es, en };
}

