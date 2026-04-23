import sanitizeHtml from 'sanitize-html';

const ALLOWED_TAGS = [
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  's',
  'del',
  'u',
  'h2',
  'h3',
  'ul',
  'ol',
  'li',
  'a',
  'blockquote',
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Contenido que probablemente ya viene del editor (HTML) frente a texto plano legacy. */
export function isProbablyEditorialHtml(raw: string): boolean {
  return /<\/?(p|ul|ol|li|h2|h3|strong|em|b|i|blockquote|br)\b/i.test(raw);
}

export function sanitizeEditorialHtml(html: string): string {
  return sanitizeHtml(html.trim(), {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          href: attribs.href ?? '',
          target: '_blank',
          rel: 'noopener noreferrer',
        },
      }),
    },
  });
}

/** HTML seguro para `dangerouslySetInnerHTML` en la web pública. */
export function editorialBodyForDisplay(raw: string | undefined | null): string {
  if (!raw?.trim()) return '';
  const s = raw;
  if (isProbablyEditorialHtml(s)) {
    return sanitizeEditorialHtml(s);
  }
  return `<p class="editorial-body-legacy whitespace-pre-wrap">${escapeHtml(s)}</p>`;
}

/** Contenido inicial para TipTap: HTML sanitizado o párrafo plano. */
export function bodyToTipTapHtml(raw: string): string {
  const s = raw?.trim() ?? '';
  if (!s) return '';
  if (isProbablyEditorialHtml(s)) {
    return sanitizeEditorialHtml(s);
  }
  return `<p>${escapeHtml(s).replace(/\n/g, '<br>')}</p>`;
}

/** Persistencia: HTML del editor se sanitiza; texto plano legacy se guarda tal cual. */
export function sanitizePressBodyForSave(raw: string): string {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  if (isProbablyEditorialHtml(s)) return sanitizeEditorialHtml(s);
  return s;
}
