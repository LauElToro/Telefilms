import sanitizeHtml from 'sanitize-html';
import { parseLegalText } from '@/lib/legalText';

const LEGAL_TAGS = [
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  's',
  'del',
  'u',
  'span',
  'h1',
  'h2',
  'h3',
  'h4',
  'ul',
  'ol',
  'li',
  'a',
  'blockquote',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function isProbablyLegalHtml(raw: string): boolean {
  return /<\/?(p|ul|ol|li|h[1-4]|strong|em|b|i|span|blockquote|br)\b/i.test(raw);
}

export function sanitizeLegalHtml(html: string): string {
  return sanitizeHtml(html.trim(), {
    allowedTags: LEGAL_TAGS,
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
      span: ['style'],
      table: ['class'],
      td: ['colspan'],
      th: ['colspan'],
    },
    /** Word suele dejar negritas en `<span style="font-weight:700">`; solo permitimos peso y tamaño de fuente. */
    allowedStyles: {
      span: {
        'font-weight': [/^(normal|bold|bolder|[1-9]00)$/i],
        'font-size': [/^\d+(?:\.\d+)?(?:pt|px|em|rem)$/i],
      },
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

/** Convierte el formato legacy (bloques de texto plano) a HTML seguro. */
function legacyPlainToLegalHtml(raw: string): string {
  const blocks = parseLegalText(raw);
  if (blocks.length === 0) {
    const t = raw.trim();
    if (!t) return '';
    return `<p>${escapeHtml(t).replace(/\n/g, '<br>')}</p>`;
  }
  const parts: string[] = [];
  for (const b of blocks) {
    if (b.type === 'h2') {
      parts.push(`<h4>${escapeHtml(b.text)}</h4>`);
    } else if (b.type === 'ul') {
      const items = b.items
        .map((it) => it.trim())
        .filter(Boolean)
        .map((it) => `<li>${escapeHtml(it)}</li>`)
        .join('');
      if (items) parts.push(`<ul>${items}</ul>`);
    } else if (b.text.trim()) {
      parts.push(`<p>${escapeHtml(b.text)}</p>`);
    }
  }
  return parts.join('');
}

/** HTML listo para la página pública (sanitizado o migrado desde texto plano). */
export function legalDocumentHtmlForDisplay(raw: string): string {
  if (!raw?.trim()) return '';
  const s = raw;
  if (isProbablyLegalHtml(s)) return sanitizeLegalHtml(s);
  return sanitizeLegalHtml(legacyPlainToLegalHtml(s));
}

/** Valor inicial / sincronización del editor TipTap. */
export function legalBodyToTipTapHtml(raw: string): string {
  const s = raw?.trim() ?? '';
  if (!s) return '';
  if (isProbablyLegalHtml(s)) return sanitizeLegalHtml(s);
  return legacyPlainToLegalHtml(s) || `<p>${escapeHtml(s).replace(/\n/g, '<br>')}</p>`;
}

/** Persistencia desde el admin: siempre HTML sanitizado. */
export function sanitizeLegalForSave(raw: string): string {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  if (isProbablyLegalHtml(s)) return sanitizeLegalHtml(s);
  return sanitizeLegalHtml(legacyPlainToLegalHtml(s));
}
