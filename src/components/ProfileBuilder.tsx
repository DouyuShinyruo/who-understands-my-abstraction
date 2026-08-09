'use client';
import { useState } from 'react';
import type { TargetProfile } from '@/lib/types';
import { api } from '@/lib/client/apiClient';
import { Button, Chip, Input, Textarea } from './ui';

interface Props {
  value: TargetProfile;
  onChange: (p: TargetProfile) => void;
}

export function ProfileBuilder({ value, onChange }: Props) {
  const [raw, setRaw] = useState(value.rawText ?? '');
  const [busy, setBusy] = useState(false);

  const extract = async () => {
    if (!raw.trim()) return;
    setBusy(true);
    try {
      const tags = await api.extractTags(raw);
      onChange({ ...value, rawText: raw, tags: tags?.length ? tags : value.tags });
    } finally {
      setBusy(false);
    }
  };

  const removeTag = (t: string) => onChange({ ...value, tags: value.tags.filter(x => x !== t) });

  return (
    <div className="flex flex-col gap-2.5">
      <Textarea
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        placeholder="粘贴对方的简介/标签/朋友圈文案…"
        label="对方画像"
        rows={3}
        data-testid="raw-input"
      />
      <Button variant="ink" size="sm" onClick={extract} disabled={busy} data-testid="extract-btn">
        {busy ? '提炼中…' : '智能提炼'}
      </Button>
      {value.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.tags.map((t) => (
            <Chip key={t} onRemove={() => removeTag(t)}>
              {t}
            </Chip>
          ))}
        </div>
      )}
      <div className="grid grid-cols-3 gap-2">
        <Input value={value.occupation ?? ''} onChange={(e) => onChange({ ...value, occupation: e.target.value })} placeholder="职业" />
        <Input value={value.mbti ?? ''} onChange={(e) => onChange({ ...value, mbti: e.target.value })} placeholder="MBTI" />
        <Input value={value.status ?? ''} onChange={(e) => onChange({ ...value, status: e.target.value })} placeholder="当前状态" />
      </div>
    </div>
  );
}
