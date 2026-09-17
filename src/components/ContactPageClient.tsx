'use client';

import { useState, type ReactNode } from 'react';
import { Mail } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import { PAGE_SHELL } from '@/constants/layout';
import { useSiteSettings } from '@/components/SiteSettingsProvider';

type Props = {
  footer: ReactNode;
};

export default function ContactPageClient({ footer }: Props) {
  const t = useTranslations('pages.contact');
  const locale = useLocale();
  const { contactEmail, contactPhone } = useSiteSettings();
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    const fd = new FormData();
    fd.set('name', name);
    fd.set('subject', subject);
    fd.set('message', message);
    fd.set('locale', 'es');
    fd.set('country', locale);
    try {
      const res = await fetch('/api/contact', { method: 'POST', body: fd });
      setStatus(res.ok ? t('formOk') : t('formError'));
      if (res.ok) {
        setName('');
        setSubject('');
        setMessage('');
      }
    } finally {
      setBusy(false);
    }
  }

  const mailHref = `mailto:${contactEmail}`;

  return (
    <InnerLayout footer={footer}>
      <main>
        <div className="relative overflow-hidden border-b border-white/10">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,rgba(0,114,206,0.22),transparent_55%)]"
            aria-hidden
          />
          <div className={`${PAGE_SHELL} relative py-14 md:py-20`}>
            <div className="mt-2 md:mt-4">
              <a
                href={mailHref}
                className="group relative mx-auto flex max-w-xl flex-col justify-between rounded-2xl border border-white/12 bg-linear-to-br from-white/[0.09] to-white/[0.02] p-8 shadow-[0_24px_80px_-32px_rgba(0,0,0,0.85)] ring-1 ring-white/10 transition-all hover:border-brand-blue/40 hover:ring-brand-blue/25 md:min-h-[200px] md:p-10"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-brand-blue/20 text-brand-blue transition-colors group-hover:bg-brand-blue/30">
                  <Mail className="h-6 w-6" aria-hidden />
                </span>
                <div className="mt-8">
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/55">
                    {t('emailLabel')}
                  </p>
                  <p className="mt-2 break-all text-lg font-semibold text-white transition-colors group-hover:text-brand-blue md:text-xl">
                    {contactEmail}
                  </p>
                  <p className="mt-3 text-sm text-white/55">{t('emailHint')}</p>
                  {contactPhone ? <p className="mt-2 text-sm text-white/70">{contactPhone}</p> : null}
                </div>
              </a>
              <form onSubmit={send} className="mx-auto mt-10 grid max-w-xl gap-3">
                <input required className="rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm" placeholder={t('formName')} value={name} onChange={(e) => setName(e.target.value)} />
                <input required className="rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm" placeholder={t('formSubject')} value={subject} onChange={(e) => setSubject(e.target.value)} />
                <textarea required className="min-h-32 rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm" placeholder={t('formMessage')} value={message} onChange={(e) => setMessage(e.target.value)} />
                <button type="submit" disabled={busy} className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black disabled:opacity-50">
                  {t('formSend')}
                </button>
                {status ? <p className="text-sm text-white/70">{status}</p> : null}
              </form>
            </div>
          </div>
        </div>
      </main>
    </InnerLayout>
  );
}
