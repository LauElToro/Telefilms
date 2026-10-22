'use client';

import { MapPin } from 'lucide-react';
import { Field, cx, ui } from '@/components/admin/ui';

export type CountryOption = { code: string; label: string };

type Props = {
  value: string;
  onChange: (code: string) => void;
  options: CountryOption[];
  /** Usuario de un país: el contenido siempre queda en su país y no se puede cambiar. */
  lockedLabel?: string | null;
  label?: string;
  hint?: string;
  disabled?: boolean;
};

export default function AdminCountrySelect({
  value,
  onChange,
  options,
  lockedLabel,
  label = 'Disponible en',
  hint,
  disabled,
}: Props) {
  if (lockedLabel) {
    return (
      <Field label={label} hint={hint ?? `Contenido propio: se ve solo en ${lockedLabel}.`}>
        <p className={cx(ui.input, 'flex items-center gap-2 bg-adm-raised/60 text-adm-muted')}>
          <MapPin className="h-4 w-4 shrink-0 text-adm-accent-fg" aria-hidden />
          Solo {lockedLabel}
        </p>
      </Field>
    );
  }
  return (
    <Field
      label={label}
      hint={
        hint ??
        (value
          ? `Contenido propio de ${options.find((o) => o.code === value)?.label ?? value}: no aparece en ningún otro país.`
          : 'Se ve en todos los países de la región.')
      }
    >
      <select value={value} onChange={(e) => onChange(e.target.value)} className={ui.select} disabled={disabled}>
        <option value="">Todos los países de la región</option>
        {options.map((o) => (
          <option key={o.code} value={o.code}>
            Solo {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}
