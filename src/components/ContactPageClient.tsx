'use client';

import type { FormEvent, ReactNode } from 'react';
import { useState, useRef } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import { PAGE_SHELL } from '@/constants/layout';
import { useUiVersion } from '@/components/UiVersionProvider';

const CONTACT_EMAIL = 'contacto@telefilms.com';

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
  const { version } = useUiVersion();
  const isV3 = version === 'v3';
  const isV2 = version === 'v2';
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fileName, setFileName] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>(
    'idle',
  );
  const [errorCode, setErrorCode] = useState<ApiErrorCode | null>(null);

  const h1 = isV3
    ? 'text-4xl md:text-5xl font-bold tracking-tight text-stone-900'
    : isV2
      ? 'text-4xl font-bold tracking-tight text-white drop-shadow-sm md:text-5xl'
      : 'text-4xl md:text-5xl font-bold tracking-tight text-white';

  const lead = isV3
    ? 'mt-4 max-w-2xl text-base md:text-lg text-stone-600 leading-relaxed'
    : isV2
      ? 'mt-4 max-w-2xl border-l-2 border-cyan-200/40 pl-4 text-base leading-relaxed text-white/88 md:text-lg'
      : 'mt-4 max-w-2xl text-base md:text-lg text-white/80 leading-relaxed';

  const card = isV3
    ? 'mt-10 max-w-2xl rounded-sm border border-stone-200 bg-white p-6 shadow-sm md:p-10'
    : isV2
      ? 'mt-10 max-w-2xl rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md md:p-10'
      : 'mt-10 max-w-2xl rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm md:p-10';

  const label = isV3
    ? 'mb-1.5 block text-xs font-semibold uppercase tracking-wider text-blue-900'
    : 'mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-blue';

  const input = isV3
    ? 'w-full rounded-sm border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 shadow-sm outline-none transition-colors placeholder:text-stone-400 focus:border-brand-blue focus:ring-1 focus:ring-brand-blue'
    : isV2
      ? 'w-full rounded-xl border border-white/20 bg-[#040b14]/40 px-3 py-2.5 text-sm text-white shadow-inner outline-none transition-colors placeholder:text-cyan-100/45 focus:border-cyan-200/50 focus:ring-1 focus:ring-cyan-200/30'
      : 'w-full rounded-lg border border-white/15 bg-brand-black/50 px-3 py-2.5 text-sm text-white outline-none transition-colors placeholder:text-white/40 focus:border-brand-blue focus:ring-1 focus:ring-brand-blue';

  const btnPrimary = isV3
    ? 'inline-flex min-h-[44px] w-full items-center justify-center rounded-sm bg-brand-blue px-6 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto'
    : isV2
      ? 'inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#040b14] px-6 py-3 text-sm font-semibold text-cyan-50 shadow-lg ring-1 ring-white/10 transition-colors hover:bg-[#0a1f35] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto'
      : 'inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-brand-blue px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white hover:text-brand-black disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto';

  const btnGhost = isV3
    ? 'text-sm font-medium text-stone-600 underline-offset-2 hover:text-brand-blue hover:underline'
    : 'text-sm font-medium text-white/80 underline-offset-2 hover:text-brand-blue hover:underline';

  const hint = isV3 ? 'text-xs text-stone-500' : 'text-xs text-white/55';

  const alertOk = isV3
    ? 'rounded-sm border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900'
    : isV2
      ? 'rounded-xl border border-cyan-200/30 bg-[#040b14]/50 px-4 py-3 text-sm text-cyan-50'
      : 'rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-sm text-white';

  const alertErr = isV3
    ? 'rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900'
    : isV2
      ? 'rounded-xl border border-red-300/40 bg-red-950/40 px-4 py-3 text-sm text-red-100'
      : 'rounded-lg border border-red-400/30 bg-red-950/50 px-4 py-3 text-sm text-red-100';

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
    return `mailto:${CONTACT_EMAIL}?subject=${subj}&body=${body}`;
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
                  className={`${isV3 ? 'text-stone-700 file:mr-3 file:rounded-sm file:border-0 file:bg-stone-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-stone-800' : isV2 ? 'text-cyan-50/90 file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-sm file:text-cyan-50' : 'text-white/90 file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-sm file:text-white'} w-full text-sm`}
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
                <a href={`mailto:${CONTACT_EMAIL}`} className={btnGhost}>
                  {t('directEmail', { email: CONTACT_EMAIL })}
                </a>
              </div>
            </form>
          </div>
        </header>
      </main>
    </InnerLayout>
  );
}
