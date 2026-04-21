'use client';

import type { FormEvent, ReactNode } from 'react';
import { useState, useRef } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import { PAGE_SHELL } from '@/constants/layout';
import { useSiteSettings } from '@/components/SiteSettingsProvider';

type Props = {
  footer: ReactNode;
};

type ApiErrorCode =
  | 'missing_fields'
  | 'too_long'
  | 'file_too_large'
  | 'file_type'
  | 'not_configured'
  | 'send_failed'
  | 'invalid_form';

export default function ContactPageClient({ footer }: Props) {
  const t = useTranslations('pages.contact');
  const locale = useLocale();
  const { contactEmail } = useSiteSettings();
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fileName, setFileName] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>(
    'idle',
  );
  const [errorCode, setErrorCode] = useState<ApiErrorCode | null>(null);

  const h1 = 'text-4xl md:text-5xl font-bold tracking-tight text-white';

  const lead = 'mt-4 max-w-2xl text-base md:text-lg text-white/80 leading-relaxed';

  const card =
    'mt-10 max-w-2xl rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm md:p-10';

  const label =
    'mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-blue';

  const input =
    'w-full rounded-lg border border-white/15 bg-brand-black/50 px-3 py-2.5 text-sm text-white outline-none transition-colors placeholder:text-white/40 focus:border-brand-blue focus:ring-1 focus:ring-brand-blue';

  const btnPrimary =
    'inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-brand-blue px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white hover:text-brand-black disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto';

  const btnGhost =
    'text-sm font-medium text-white/80 underline-offset-2 hover:text-brand-blue hover:underline';

  const hint = 'text-xs text-white/55';

  const alertOk =
    'rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-sm text-white';

  const alertErr =
    'rounded-lg border border-red-400/30 bg-red-950/50 px-4 py-3 text-sm text-red-100';

  const fileInputClass =
    'w-full text-sm text-white/90 file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-sm file:text-white';

  const errorMessage = (code: ApiErrorCode | null) => {
    if (!code) return t('errorGeneric');
    const map: Record<ApiErrorCode, string> = {
      missing_fields: t('errorMissing'),
      too_long: t('errorTooLong'),
      file_too_large: t('errorFileTooLarge'),
      file_type: t('errorFileType'),
      not_configured: t('errorNotConfigured'),
      send_failed: t('errorSendFailed'),
      invalid_form: t('errorGeneric'),
    };
    return map[code] ?? t('errorGeneric');
  };

  const mailtoFallback = (name: string, subject: string, message: string) => {
    const subj = encodeURIComponent(`[Telefilms] ${subject}`);
    const body = encodeURIComponent(
      `${t('mailtoNameLine', { name })}\n\n${message}\n\n${t('mailtoFooter')}`,
    );
    return `mailto:${contactEmail}?subject=${subj}&body=${body}`;
  };

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorCode(null);
    setStatus('loading');

    const form = e.currentTarget;
    const fd = new FormData(form);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        body: fd,
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: ApiErrorCode;
      };

      if (res.ok) {
        setStatus('success');
        form.reset();
        setFileName(null);
        return;
      }

      setStatus('error');
      setErrorCode(data.error ?? 'send_failed');
    } catch {
      setStatus('error');
      setErrorCode('send_failed');
    }
  }

  return (
    <InnerLayout footer={footer}>
      <main>
        <header className={`${PAGE_SHELL} pt-28 pb-12 md:pt-32 md:pb-16`}>
          <h1 className={h1}>{t('title')}</h1>
          <p className={lead}>{t('lead')}</p>

          <div className={card}>
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              className="flex flex-col gap-6"
              noValidate
            >
              <input type="hidden" name="locale" value={locale} />
              <div>
                <label htmlFor="contact-name" className={label}>
                  {t('fieldName')}
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={200}
                  placeholder={t('placeholderName')}
                  className={input}
                />
              </div>

              <div>
                <label htmlFor="contact-subject" className={label}>
                  {t('fieldSubject')}
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  maxLength={300}
                  placeholder={t('placeholderSubject')}
                  className={input}
                />
              </div>

              <div>
                <label htmlFor="contact-message" className={label}>
                  {t('fieldMessage')}
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={6}
                  maxLength={20000}
                  placeholder={t('placeholderMessage')}
                  className={`${input} min-h-[140px] resize-y`}
                />
              </div>

              <div>
                <label htmlFor="contact-attachment" className={label}>
                  {t('fieldAttachment')}
                </label>
                <input
                  ref={fileInputRef}
                  id="contact-attachment"
                  name="attachment"
                  type="file"
                  accept=".png,.jpg,.jpeg,.webp,.pdf,image/png,image/jpeg,image/webp,application/pdf"
                  className={fileInputClass}
                  onChange={(ev) => {
                    const f = ev.target.files?.[0];
                    setFileName(f ? f.name : null);
                  }}
                />
                <p className={`${hint} mt-2`}>{t('attachmentHint')}</p>
                {fileName ? (
                  <p className={`${hint} mt-1 font-medium`}>
                    {t('attachmentSelected', { name: fileName })}
                  </p>
                ) : null}
              </div>

              {status === 'success' ? (
                <p className={alertOk} role="status">
                  {t('successMessage')}
                </p>
              ) : null}

              {status === 'error' ? (
                <div className={alertErr} role="alert">
                  <p>{errorMessage(errorCode)}</p>
                  {errorCode === 'not_configured' ? (
                    <p className="mt-2 text-sm opacity-90">
                      <a
                        href={mailtoFallback(
                          (
                            formRef.current?.elements.namedItem(
                              'name',
                            ) as HTMLInputElement
                          )?.value ?? '',
                          (
                            formRef.current?.elements.namedItem(
                              'subject',
                            ) as HTMLInputElement
                          )?.value ?? '',
                          (
                            formRef.current?.elements.namedItem(
                              'message',
                            ) as HTMLTextAreaElement
                          )?.value ?? '',
                        )}
                        className="font-semibold underline underline-offset-2"
                      >
                        {t('openMailto')}
                      </a>
                      {fileName ? ` ${t('mailtoNoAttachment')}` : null}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className={btnPrimary}
                >
                  {status === 'loading' ? t('submitting') : t('submit')}
                </button>
                <a href={`mailto:${contactEmail}`} className={btnGhost}>
                  {t('directEmail', { email: contactEmail })}
                </a>
              </div>
            </form>
          </div>
        </header>
      </main>
    </InnerLayout>
  );
}
