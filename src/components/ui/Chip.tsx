import type { MouseEventHandler, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  active?: boolean;
  onClick?: MouseEventHandler<HTMLSpanElement>;
  onEdit?: MouseEventHandler<HTMLButtonElement>;
  onRemove?: MouseEventHandler<HTMLButtonElement>;
}

export function Chip({ children, active = false, onClick, onEdit, onRemove }: Props) {
  const base = active
    ? 'bg-accent text-white border-transparent'
    : 'bg-background text-foreground border-border hover:border-accent-border';
  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${base} ${onClick ? 'cursor-pointer' : ''}`}
    >
      {children}
      {onEdit ? (
        <button type="button" onClick={onEdit} className="text-[10px] opacity-60 hover:opacity-100">✎</button>
      ) : null}
      {onRemove ? (
        <button type="button" onClick={onRemove} aria-label="移除" className="text-[11px] leading-none opacity-50 hover:opacity-100">×</button>
      ) : null}
    </span>
  );
}
