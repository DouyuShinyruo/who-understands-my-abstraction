import type { TextareaHTMLAttributes, ReactNode } from 'react';

interface Props extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: ReactNode;
}

export function Textarea({ label, className = '', ...rest }: Props) {
  return (
    <label className="flex flex-col gap-1">
      {label ? <span className="font-mono text-[10px] uppercase tracking-wider text-muted-2">{label}</span> : null}
      <textarea
        {...rest}
        className={`rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-2 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 ${className}`}
      />
    </label>
  );
}
