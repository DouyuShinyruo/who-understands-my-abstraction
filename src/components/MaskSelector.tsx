'use client';
import { MASKS } from '@/lib/server/llm/promptTemplates';
import type { MaskConfig, MaskType } from '@/lib/types';
import { Chip, Input } from './ui';

interface Props {
  value: MaskConfig;
  onChange: (m: MaskConfig) => void;
}

const PRESETS: Exclude<MaskType, 'custom'>[] = ['insight_lotus', 'gentle_knife', 'rational_straight'];

export function MaskSelector({ value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((t) => {
          const m = MASKS[t];
          const active = value.type === t;
          return (
            <Chip key={t} active={active} onClick={() => onChange({ type: t })}>
              {m.emoji} {m.name}
            </Chip>
          );
        })}
      </div>
      <details className="text-xs">
        <summary className="cursor-pointer text-muted">自定义面具</summary>
        <Input
          value={value.type === 'custom' ? (value.customPrompt ?? '') : ''}
          onChange={(e) => onChange({ type: 'custom', customPrompt: e.target.value })}
          placeholder="一句话描述你的语气,如 我是处女座,说话带刺"
          className="mt-2"
          data-testid="custom-mask-input"
        />
      </details>
    </div>
  );
}
