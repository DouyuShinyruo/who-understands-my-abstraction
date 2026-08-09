import type { ReactNode } from 'react';

interface Props {
  tone?: 'info' | 'danger';
  children: ReactNode;
}

export function Banner({ tone = 'info', children }: Props) {
  const palette =
    tone === 'danger'
      ? 'bg-danger-tint text-danger border-danger/30'
      : 'bg-accent-tint text-accent-ink border-accent-border';
  return <div className={`rounded-lg border px-3 py-2 text-sm ${palette}`}>{children}</div>;
}
