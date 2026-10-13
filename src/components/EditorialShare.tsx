'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Check, Facebook, Link2, MessageCircle } from 'lucide-react';
import { XIcon } from '@/components/SocialLinks';

const button =
  'inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors duration-300 hover:border-brand-highlight hover:text-brand-highlight';

export default function EditorialShare({ title }: { title: string }) {
  const t = useTranslations('pages.article');
  const [url, setUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setUrl(window.location.href);
  }, []);

  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(title);
  const links = [
    { label: 'WhatsApp', href: `https://wa.me/?text=${encodedText}%20${encodedUrl}`, icon: <MessageCircle size={16} strokeWidth={1.75} /> },
    { label: 'X', href: `https://x.com/intent/post?text=${encodedText}&url=${encodedUrl}`, icon: <XIcon size={14} /> },
    { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, icon: <Facebook size={16} strokeWidth={1.75} /> },
  ];

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  return (
    <div className="flex items-center gap-2">
      <span className="mr-1 font-sans text-xs uppercase tracking-[0.16em] text-brand-muted">{t('share')}</span>
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t('shareOn', { network: link.label })}
          className={button}
        >
          {link.icon}
        </a>
      ))}
      <button type="button" onClick={copy} aria-label={copied ? t('copied') : t('copyLink')} title={copied ? t('copied') : t('copyLink')} className={button}>
        {copied ? <Check size={16} strokeWidth={2} className="text-brand-highlight" /> : <Link2 size={16} strokeWidth={1.75} />}
      </button>
    </div>
  );
}
