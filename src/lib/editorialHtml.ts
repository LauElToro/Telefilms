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
  'img',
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
      img: ['src', 'alt', 'title', 'width', 'height', 'loading', 'decoding'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedSchemesByTag: {
      img: ['http', 'https'],
    },
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          href: attribs.href ?? '',
          target: '_blank',
          rel: 'noopener noreferrer',
        },
      }),
      img: (tagName, attribs) => ({
        tagName,
        attribs: {
          src: attribs.src ?? '',
          alt: attribs.alt ?? '',
          title: attribs.title ?? undefined,
          width: attribs.width ?? undefined,
          height: attribs.height ?? undefined,
          loading: attribs.loading ?? 'lazy',
          decoding: attribs.decoding ?? 'async',
          referrerpolicy: 'no-referrer',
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
