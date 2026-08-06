'use client';
import { useState } from 'react';
import type { TargetProfile } from '@/lib/types';
import { api } from '@/lib/client/apiClient';

interface Props { value: TargetProfile; onChange: (p: TargetProfile) => void; }

export function ProfileBuilder({ value, onChange }: Props) {
  const [raw, setRaw] = useState(value.rawText ?? '');
  const [busy, setBusy] = useState(false);

  const extract = async () => {
    if (!raw.trim()) return;
    setBusy(true);
    try {
      const tags = await api.extractTags(raw);
      onChange({ ...value, rawText: raw, tags: tags?.length ? tags : value.tags });
    } finally { setBusy(false); }
  };

  return (
    <div className="flex flex-col gap-2">
      <textarea value={raw} onChange={e => setRaw(e.target.value)} placeholder="粘贴对方的简介/标签/朋友圈文案…"
        className="w-full rounded border border-gray-300 p-2 text-sm" rows={3} data-testid="raw-input" />
      <button onClick={extract} disabled={busy} className="self-start rounded bg-gray-900 text-white text-xs px-3 py-1.5 disabled:opacity-50" data-testid="extract-btn">
        {busy ? '提炼中…' : '智能提炼'}
      </button>
      <div className="flex flex-wrap gap-1">
        {value.tags.map(t => (
          <span key={t} className="text-xs rounded-full bg-pink-50 text-pink-600 px-2 py-0.5">{t}</span>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        <input value={value.occupation ?? ''} onChange={e => onChange({ ...value, occupation: e.target.value })} placeholder="职业" className="rounded border border-gray-300 p-1.5 text-sm" />
        <input value={value.mbti ?? ''} onChange={e => onChange({ ...value, mbti: e.target.value })} placeholder="MBTI" className="rounded border border-gray-300 p-1.5 text-sm" />
        <input value={value.status ?? ''} onChange={e => onChange({ ...value, status: e.target.value })} placeholder="当前状态" className="rounded border border-gray-300 p-1.5 text-sm" />
      </div>
    </div>
  );
}
