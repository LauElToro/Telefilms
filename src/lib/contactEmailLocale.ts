/** Etiquetas del correo generado por /api/contact (no confundir con títulos de películas). */
export type ContactFormLocale = 'es' | 'en';

export function parseContactLocale(raw: string | null): ContactFormLocale {
  return raw === 'en' ? 'en' : 'es';
}

export function getContactEmailLabels(locale: ContactFormLocale) {
  return locale === 'en' ? LABELS.en : LABELS.es;
}

const LABELS = {
  es: {
    htmlName: 'Nombre',
    htmlEmail: 'Correo',
    htmlSubject: 'Asunto (formulario)',
    emailSubjectPrefix: '[Diamond Films — contacto web]',
    defaultAttachmentName: 'adjunto',
  },
  en: {
    htmlName: 'Name',
    htmlEmail: 'Email',
    htmlSubject: 'Subject (form)',
    emailSubjectPrefix: '[Diamond Films — website contact]',
    defaultAttachmentName: 'attachment',
  },
} as const;
