'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CTA_SOLID, FIELD } from '@/components/publicUi';
import { useSiteSettings } from '@/components/SiteSettingsProvider';

export default function ContactForm() {
  const t = useTranslations('pages.contact');
  const locale = useLocale();
  const { contactEmail } = useSiteSettings();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function reset() {
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  }

  function openMailFallback() {
    const body = `${message}\n\n— ${name} <${email}>`;
    window.location.href =
      `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    const fd = new FormData();
    fd.set('name', name);
    fd.set('email', email);
    fd.set('subject', subject);
    fd.set('message', message);
    fd.set('locale', 'es');
    fd.set('country', locale);
    try {
      const res = await fetch('/api/contact', { method: 'POST', body: fd });
      if (res.ok) {
        setStatus(t('formOk'));
        reset();
      } else if (res.status === 503 && contactEmail) {
        openMailFallback();
        setStatus(t('formMailFallback'));
      } else {
        setStatus(t('formError'));
      }
    } catch {
      setStatus(t('formError'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={send} className="grid gap-3">
      <input
        required
        className={FIELD}
        placeholder={t('formName')}
        autoComplete="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        required
        type="email"
        className={FIELD}
        placeholder={t('formEmail')}
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        required
        className={FIELD}
        placeholder={t('formSubject')}
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
      />
      <textarea
        required
        className={`${FIELD} min-h-36 resize-y`}
        placeholder={t('formMessage')}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />
      <button type="submit" disabled={busy} className={`${CTA_SOLID} mt-2 w-fit`}>
        {busy ? t('formSending') : t('formSend')}
      </button>
      {status ? (
        <p className="text-sm text-white/55" role="status">
          {status}
        </p>
      ) : null}
    </form>
  );
}
