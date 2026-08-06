'use client';
import { useState } from 'react';
import type { Slot } from '@/lib/types';

interface Props {
  slot: Slot;
  label: string;
  text: string;
  loading: boolean;
  disabled?: boolean;
  onChoose: (text: string) => void;
}

export function ReplyCard({ slot, label, text, loading, disabled, onChoose }: Props) {
  const [copied, setCopied] = useState(false);
  const handle = async () => {
    if (!text) return;
    try { await navigator.clipboard.writeText(text); } catch { /* clipboard may be blocked in tests */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
    onChoose(text);
  };
  return (
    <button
      disabled={disabled || loading || !text}
      onClick={handle}
      data-testid={`card-${slot}`}
      className="w-full text-left rounded-xl border border-gray-200 p-3 hover:border-pink-400 disabled:opacity-50 transition"
    >
      <div className="text-xs font-semibold text-pink-500 mb-1">{label}</div>
      {loading && !text ? (
        <div className="space-y-1.5">
          <div className="h-3 bg-gray-200 rounded animate-pulse" />
          <div className="h-3 bg-gray-200 rounded animate-pulse w-2/3" />
        </div>
      ) : (
        <div className="text-sm text-gray-800 whitespace-pre-wrap">{text}</div>
      )}
      {copied && <div className="text-xs text-green-600 mt-1">已复制,去发给他/她</div>}
    </button>
  );
}
