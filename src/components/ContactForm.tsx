'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CTA_SOLID, FIELD } from '@/components/publicUi';

export default function ContactForm() {
  const t = useTranslations('pages.contact');
  const locale = useLocale();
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

  return (
    <form onSubmit={send} className="grid gap-3">
      <input
        required
        className={FIELD}
        placeholder={t('formName')}
        value={name}
        onChange={(e) => setName(e.target.value)}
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
        {t('formSend')}
      </button>
      {status ? <p className="text-sm text-white/55">{status}</p> : null}
    </form>
  );
}
