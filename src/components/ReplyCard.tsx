'use client';
import { useState } from 'react';
import type { Slot } from '@/lib/types';
import { Skeleton } from './ui';

interface Props {
  slot: Slot;
  label: string;
  text: string;
  loading: boolean;
  disabled?: boolean;
  active?: boolean;
  onChoose: (text: string) => void;
}

export function ReplyCard({ slot, label, text, loading, disabled, active = false, onChoose }: Props) {
  const [copied, setCopied] = useState(false);
  const handle = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* clipboard may be blocked in tests */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
    onChoose(text);
  };
  return (
    <button
      disabled={disabled || loading || !text}
      onClick={handle}
      data-testid={`card-${slot}`}
      style={active ? { boxShadow: 'inset 3px 0 0 var(--accent)' } : undefined}
      className={`w-full rounded-xl border p-3 text-left transition-colors ${
        active ? 'border-accent-border bg-accent-tint' : 'border-border bg-background hover:border-accent-border'
      } disabled:cursor-not-allowed disabled:opacity-50`}
    >
      <div className="mb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-accent-ink">{label}</div>
      {loading && !text ? (
        <div className="space-y-1.5">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-2/3" />
        </div>
      ) : (
        <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">{text}</div>
      )}
      {active && <div className="mt-1 text-[11px] text-accent-ink">已选用</div>}
      {copied && !active && <div className="mt-1 text-[11px] text-green-600">已复制,去发给他/她</div>}
    </button>
  );
}
