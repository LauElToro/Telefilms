import { Facebook, Instagram, Youtube } from 'lucide-react';

const ORDER = ['youtube', 'instagram', 'facebook', 'x', 'tiktok'];

export function XIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M14.7 3h3.1l-6.8 7.8L19.2 21h-5.2l-4.1-5.4L5.4 21H2.3l7.3-8.3L2.8 3h5.3l3.7 4.9L14.7 3Zm-1.1 16.2h1.7L7.5 4.7H5.7l7.9 14.5Z" />
    </svg>
  );
}

function TikTokIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M14.5 3c.4 2.4 1.8 4.1 4.1 4.4v2.5c-1.4 0-2.7-.4-3.9-1.2v6.6c0 3.3-2.6 5.9-6 5.9S2.7 18.6 2.7 15.3c0-3.2 2.5-5.8 5.7-5.9v2.6c-1.7.1-3.1 1.5-3.1 3.3 0 1.8 1.5 3.3 3.3 3.3s3.3-1.5 3.3-3.3V3h2.6Z" />
    </svg>
  );
}

const ICONS: Record<string, typeof Instagram> = {
  instagram: Instagram,
  facebook: Facebook,
  youtube: Youtube,
};

type Props = {
  social: Record<string, string>;
  className?: string;
};

export default function SocialLinks({ social, className }: Props) {
  const networks = Object.entries(social ?? {})
    .filter(([, url]) => url)
    .sort(([a], [b]) => {
      const ia = ORDER.indexOf(a.toLowerCase());
      const ib = ORDER.indexOf(b.toLowerCase());
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  if (networks.length === 0) return null;

  return (
    <ul className={className ?? 'flex flex-wrap items-center gap-3'}>
      {networks.map(([name, url]) => {
        const key = name.toLowerCase();
        const Icon = ICONS[key];
        return (
          <li key={name}>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              aria-label={name}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors duration-300 hover:border-brand-highlight hover:text-brand-highlight"
            >
              {key === 'tiktok' ? (
                <TikTokIcon />
              ) : key === 'x' ? (
                <XIcon />
              ) : Icon ? (
                <Icon size={16} strokeWidth={1.75} />
              ) : (
                <span className="font-ui text-[10px] font-semibold uppercase">{name.slice(0, 2)}</span>
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
