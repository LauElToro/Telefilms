'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { COUNTRIES, COUNTRY_LABELS, type CountryCode } from '@/lib/countries';
import { CTA_SOLID, FIELD } from '@/components/publicUi';
import { readSessionUtm } from '@/lib/utm';

type Props = {
  onSuccess?: () => void;
  variant?: 'popup' | 'inline';
};

export default function NewsletterForm({ onSuccess, variant = 'popup' }: Props) {
  const t = useTranslations('pages.newsletter');
  const locale = useLocale();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState(locale);
  const [age, setAge] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const inline = variant === 'inline';

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const submittedAge = Number(age);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, country, age: submittedAge, utm: readSessionUtm() }),
      });
      if (res.ok) {
        onSuccess?.();
        return;
      }
      setError(t('error'));
    } catch {
      setError(t('error'));
    } finally {
      setBusy(false);
    }
  }

  const field = inline ? FIELD : (
    'w-full appearance-none rounded-xl border border-white/12 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-white outline-none ' +
    'placeholder:text-white/28 transition-colors hover:border-white/22 ' +
    'focus:border-brand-highlight/70 focus:ring-2 focus:ring-brand-highlight/25 ' +
    '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'
  );

  if (inline) {
    const label = 'font-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45';
    return (
      <form
        onSubmit={onSubmit}
        className="grid w-full gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1.35fr)_minmax(0,0.95fr)_5.75rem_auto] xl:items-end"
      >
        <label className="grid gap-1.5">
          <span className={label}>{t('name')}</span>
          <input
            className={field}
            required
            autoComplete="name"
            name="name"
            placeholder={t('name')}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="grid gap-1.5">
          <span className={label}>{t('email')}</span>
          <input
            className={field}
            required
            type="email"
            autoComplete="email"
            name="email"
            placeholder="nombre@correo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="grid gap-1.5">
          <span className={label}>{t('country')}</span>
          <select
            className={field}
            value={country}
            name="country"
            autoComplete="country"
            onChange={(e) => setCountry(e.target.value)}
          >
            {COUNTRIES.map((c) => (
              <option key={c} value={c} className="bg-[#111] text-white">
                {COUNTRY_LABELS[c as CountryCode]}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className={label}>{t('age')}</span>
          <input
            className={field}
            required
            type="number"
            inputMode="numeric"
            min={1}
            max={120}
            name="age"
            placeholder="18"
            value={age}
            onChange={(e) => setAge(e.target.value)}
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className={`${CTA_SOLID} h-[46px] rounded-lg px-5 uppercase tracking-[0.14em] sm:col-span-2 xl:col-span-1`}
        >
          {busy ? t('submitting') : t('submit')}
        </button>
        {error ? (
          <p className="text-sm text-red-300/90 sm:col-span-2 xl:col-span-5" role="alert">
            {error}
          </p>
        ) : (
          <p className="text-[11px] leading-relaxed text-white/40 sm:col-span-2 xl:col-span-5">{t('privacy')}</p>
        )}
      </form>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      <label className="grid gap-1.5">
        <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">
          {t('name')}
        </span>
        <input
          className={field}
          required
          autoComplete="name"
          name="name"
          placeholder={t('name')}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <label className="grid gap-1.5">
        <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">
          {t('email')}
        </span>
        <input
          className={field}
          required
          type="email"
          autoComplete="email"
          name="email"
          placeholder="nombre@correo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="grid gap-1.5">
          <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">
            {t('country')}
          </span>
          <select
            className={field}
            value={country}
            name="country"
            autoComplete="country"
            onChange={(e) => setCountry(e.target.value)}
          >
            {COUNTRIES.map((c) => (
              <option key={c} value={c} className="bg-[#111] text-white">
                {COUNTRY_LABELS[c as CountryCode]}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">
            {t('age')}
          </span>
          <input
            className={field}
            required
            type="number"
            inputMode="numeric"
            min={1}
            max={120}
            name="age"
            placeholder="18"
            value={age}
            onChange={(e) => setAge(e.target.value)}
          />
        </label>
      </div>
      <div className={inline ? 'pt-1' : 'sticky bottom-0 -mx-1 bg-[#111111] pt-2'}>
        <button
          type="submit"
          disabled={busy}
          className={
            inline
              ? `${CTA_SOLID} w-full sm:w-fit`
              : 'h-11 w-full rounded-full bg-white font-sans text-sm font-normal tracking-wide text-black transition hover:bg-white/90 active:scale-[0.99] disabled:opacity-50'
          }
        >
          {busy ? t('submitting') : t('submit')}
        </button>
        {error ? (
          <p className={`mt-2 text-sm text-red-300/90 ${inline ? '' : 'text-center'}`} role="alert">
            {error}
          </p>
        ) : (
          <p className={`mt-2 text-[11px] leading-relaxed text-white/40 ${inline ? '' : 'text-center'}`}>
            {t('privacy')}
          </p>
        )}
      </div>
    </form>
  );
}
