import { Facebook, Instagram, Youtube } from 'lucide-react';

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
  const networks = Object.entries(social ?? {}).filter(([, url]) => url);
  if (networks.length === 0) return null;

  return (
    <ul className={className ?? 'flex flex-wrap items-center gap-3'}>
      {networks.map(([name, url]) => {
        const Icon = ICONS[name.toLowerCase()] ?? Instagram;
        return (
          <li key={name}>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              aria-label={name}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors duration-300 hover:border-white/40 hover:text-white"
            >
              <Icon size={16} strokeWidth={1.75} />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
