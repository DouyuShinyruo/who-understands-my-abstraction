import type { HTMLAttributes, ReactNode } from 'react';

interface Props extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ children, className = '', ...rest }: Props) {
  return (
    <div {...rest} className={`rounded-xl border border-border bg-background ${className}`}>
      {children}
    </div>
  );
}
