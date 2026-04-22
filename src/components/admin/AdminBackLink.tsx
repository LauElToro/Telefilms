import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

type Props = {
  href: string;
  /** Texto tras la flecha, ej. «Volver a Prensa». */
  label: string;
};

/** Enlace de retorno al listado (mismo patrón que «Volver al catálogo» en la ficha pública). */
export default function AdminBackLink({ href, label }: Props) {
  return (
    <Link
      href={href}
      className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-zinc-400 transition-colors hover:text-white"
    >
      <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden />
      <span>{label}</span>
    </Link>
  );
}
