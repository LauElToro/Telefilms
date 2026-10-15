import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

const btnBase =
  'inline-flex h-9 shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-[10px] px-3.5 text-[13px] font-bold transition-colors disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-adm-accent/30';

const fieldBase =
  'rounded-[10px] border border-adm-line-strong bg-adm-input text-sm text-adm-fg placeholder:text-adm-subtle outline-none transition focus:border-adm-accent focus:ring-3 focus:ring-adm-accent/20 disabled:opacity-60';

const inputBase = `w-full ${fieldBase}`;

export const ui = {
  btnPrimary: `${btnBase} bg-adm-accent text-white shadow-[0_10px_24px_-14px_var(--adm-accent)] hover:bg-adm-accent-hover`,
  btnSecondary: `${btnBase} border border-adm-line-strong bg-adm-card text-adm-fg hover:bg-adm-raised`,
  btnGhost: `${btnBase} text-adm-muted hover:bg-adm-raised hover:text-adm-fg`,
  btnDanger: `${btnBase} border border-adm-danger/35 bg-adm-danger/10 text-adm-danger hover:bg-adm-danger/20`,
  btnSm: 'h-8 px-2.5 text-xs',
  iconBtn:
    'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-adm-line bg-adm-card text-adm-muted transition-colors hover:bg-adm-raised hover:text-adm-fg disabled:opacity-40',
  input: `${inputBase} h-10 px-3`,
  textarea: `${inputBase} px-3 py-2.5 leading-relaxed`,
  select: `${inputBase} h-10 px-3 pr-8`,
  selectInline: `${fieldBase} h-9 w-auto px-3 pr-8 text-[13px]`,
  mono: 'font-mono text-xs',
  label: 'text-[13px] font-semibold text-adm-fg',
  hint: 'text-xs leading-relaxed text-adm-muted',
  card: 'rounded-[18px] border border-adm-line bg-adm-card shadow-[var(--adm-shadow)]',
  inset: 'rounded-[14px] border border-adm-line bg-adm-raised/60',
  checkbox: 'h-4 w-4 shrink-0 cursor-pointer accent-[var(--adm-accent)]',
  overline: 'text-[11px] font-bold uppercase tracking-[0.09em] text-adm-subtle',
};

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

export function PageHeader({
  title,
  subtitle,
  actions,
  eyebrow,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  eyebrow?: ReactNode;
}) {
  return (
    <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? <div className="mb-2">{eyebrow}</div> : null}
        <h1 className="text-[26px] font-extrabold leading-tight tracking-[-0.03em] text-adm-fg sm:text-[28px]">
          {title}
        </h1>
        {subtitle ? <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-adm-muted">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

export function Card({
  title,
  description,
  icon: Icon,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: ReactNode;
  description?: ReactNode;
  icon?: LucideIcon;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  const hasHead = title || description || actions;
  return (
    <section className={cx(ui.card, className)}>
      {hasHead ? (
        <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5">
          <div className="flex min-w-0 items-start gap-3">
            {Icon ? (
              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-adm-accent/12 text-adm-accent-fg">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
            ) : null}
            <div className="min-w-0">
              {title ? <h2 className="text-[15px] font-bold tracking-[-0.01em] text-adm-fg">{title}</h2> : null}
              {description ? <p className="mt-0.5 text-[13px] leading-relaxed text-adm-muted">{description}</p> : null}
            </div>
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
      ) : null}
      <div className={cx('p-5', bodyClassName)}>{children}</div>
    </section>
  );
}

type Tone = 'neutral' | 'accent' | 'ok' | 'warn' | 'danger';

const toneText: Record<Tone, string> = {
  neutral: 'text-adm-muted',
  accent: 'text-adm-accent-fg',
  ok: 'text-adm-ok',
  warn: 'text-adm-warn',
  danger: 'text-adm-danger',
};

const toneBadge: Record<Tone, string> = {
  neutral: 'border-adm-line-strong bg-adm-raised text-adm-muted',
  accent: 'border-adm-accent/35 bg-adm-accent/12 text-adm-accent-fg',
  ok: 'border-adm-ok/30 bg-adm-ok/10 text-adm-ok',
  warn: 'border-adm-warn/30 bg-adm-warn/10 text-adm-warn',
  danger: 'border-adm-danger/30 bg-adm-danger/10 text-adm-danger',
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'neutral',
}: {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  icon?: LucideIcon;
  tone?: Tone;
}) {
  return (
    <div className="rounded-[14px] border border-adm-line bg-adm-card p-4 shadow-[var(--adm-shadow)]">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-adm-muted">{label}</p>
        {Icon ? <Icon className={cx('h-4 w-4 shrink-0', toneText[tone])} aria-hidden /> : null}
      </div>
      <p className="mt-2 text-2xl font-extrabold tabular-nums tracking-[-0.02em] text-adm-fg">{value}</p>
      {hint ? <p className={cx('mt-1 text-xs font-semibold', toneText[tone])}>{hint}</p> : null}
    </div>
  );
}

export function Badge({ tone = 'neutral', children, dot }: { tone?: Tone; children: ReactNode; dot?: boolean }) {
  return (
    <span
      className={cx(
        'inline-flex h-6 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-[11px] font-bold',
        toneBadge[tone],
      )}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden /> : null}
      {children}
    </span>
  );
}

export function Field({
  label,
  htmlFor,
  required,
  optional,
  hint,
  count,
  max,
  children,
  className,
}: {
  label: ReactNode;
  htmlFor?: string;
  required?: boolean;
  optional?: boolean;
  hint?: ReactNode;
  count?: number;
  max?: number;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx('block', className)}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={htmlFor} className="flex items-center gap-2">
          <span className={ui.label}>{label}</span>
          {required ? (
            <span className="rounded-full bg-adm-accent/12 px-1.5 py-px text-[10px] font-bold uppercase tracking-wide text-adm-accent-fg">
              obligatorio
            </span>
          ) : optional ? (
            <span className="text-[11px] font-medium text-adm-subtle">opcional</span>
          ) : null}
        </label>
        {typeof count === 'number' ? (
          <span
            className={cx(
              'text-[11px] tabular-nums',
              max && count > max ? 'font-bold text-adm-danger' : 'text-adm-subtle',
            )}
          >
            {count}
            {max ? `/${max}` : ''}
          </span>
        ) : null}
      </div>
      {children}
      {hint ? <p className={cx(ui.hint, 'mt-1.5')}>{hint}</p> : null}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cx(
        'flex flex-col items-center justify-center rounded-[16px] border border-dashed border-adm-line-strong px-6 py-10 text-center',
        className,
      )}
    >
      {Icon ? (
        <span className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-adm-raised text-adm-muted">
          <Icon className="h-5 w-5" aria-hidden />
        </span>
      ) : null}
      <p className="text-sm font-bold text-adm-fg">{title}</p>
      {description ? <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-adm-muted">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  size = 'md',
}: {
  options: { value: T; label: ReactNode; count?: number }[];
  value: T;
  onChange: (v: T) => void;
  label?: string;
  size?: 'sm' | 'md';
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="inline-flex max-w-full shrink-0 gap-1 overflow-x-auto rounded-[12px] border border-adm-line bg-adm-raised/70 p-1 [scrollbar-width:none]"
    >
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o.value)}
            className={cx(
              'inline-flex items-center gap-1.5 whitespace-nowrap rounded-[9px] font-semibold transition-colors',
              size === 'sm' ? 'h-7 px-2.5 text-xs' : 'h-8 px-3 text-[13px]',
              on ? 'bg-adm-card text-adm-fg shadow-sm ring-1 ring-adm-line-strong' : 'text-adm-muted hover:text-adm-fg',
            )}
          >
            {o.label}
            {typeof o.count === 'number' ? (
              <span className={cx('tabular-nums text-[11px]', on ? 'text-adm-accent-fg' : 'text-adm-subtle')}>
                {o.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}) {
  return (
    <label
      className={cx(
        'flex cursor-pointer items-start justify-between gap-4 rounded-[12px] border border-adm-line bg-adm-raised/50 px-4 py-3 transition-colors hover:border-adm-line-strong',
        disabled && 'pointer-events-none opacity-60',
      )}
    >
      <span className="min-w-0">
        <span className="block text-[13px] font-semibold text-adm-fg">{label}</span>
        {description ? <span className="mt-0.5 block text-xs leading-relaxed text-adm-muted">{description}</span> : null}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="h-5 w-9 rounded-full bg-adm-line-strong transition-colors peer-checked:bg-adm-accent peer-focus-visible:ring-3 peer-focus-visible:ring-adm-accent/30" />
        <span className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4" />
      </span>
    </label>
  );
}

export function Notice({
  tone = 'accent',
  icon: Icon,
  title,
  children,
  action,
}: {
  tone?: Tone;
  icon?: LucideIcon;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className={cx('flex flex-col gap-3 rounded-[14px] border px-4 py-3 sm:flex-row sm:items-center', toneBadge[tone])}>
      <div className="flex min-w-0 flex-1 items-start gap-3">
        {Icon ? <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> : null}
        <div className="min-w-0 text-[13px] leading-relaxed">
          {title ? <p className="font-bold text-adm-fg">{title}</p> : null}
          {children ? <div className="text-adm-muted">{children}</div> : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
