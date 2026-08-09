import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'ink' | 'ghost' | 'danger';
type Size = 'sm' | 'md';

const BASE =
  'inline-flex items-center justify-center gap-1.5 font-semibold rounded-lg transition-colors ' +
  'disabled:opacity-50 disabled:cursor-not-allowed ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-accent text-white hover:bg-accent-strong',
  ink: 'bg-foreground text-background hover:opacity-90',
  ghost: 'bg-transparent text-muted border border-border hover:bg-surface hover:text-foreground',
  danger: 'bg-danger text-white hover:opacity-90',
};

const SIZES: Record<Size, string> = { sm: 'text-xs px-3 py-1.5', md: 'text-sm px-4 py-2' };

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  children: ReactNode;
}

export function Button({ variant = 'primary', size = 'md', loading = false, className = '', children, ...rest }: Props) {
  return (
    <button
      {...rest}
      aria-busy={loading || undefined}
      className={`${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${loading ? 'cursor-wait' : ''} ${className}`}
    >
      {children}
    </button>
  );
}
