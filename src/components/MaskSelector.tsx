'use client';
import { MASKS } from '@/lib/server/llm/promptTemplates';
import type { MaskConfig, MaskType } from '@/lib/types';

interface Props {
  value: MaskConfig;
  onChange: (m: MaskConfig) => void;
}

const PRESETS: Exclude<MaskType, 'custom'>[] = ['insight_lotus', 'gentle_knife', 'rational_straight'];

export function MaskSelector({ value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        {PRESETS.map(t => {
          const m = MASKS[t];
          const active = value.type === t;
          return (
            <button key={t} onClick={() => onChange({ type: t })}
              className={`px-3 py-1.5 rounded-full text-sm border ${active ? 'bg-pink-500 text-white border-pink-500' : 'border-gray-300'}`}>
              {m.emoji} {m.name}
            </button>
          );
        })}
      </div>
      <details className="text-xs">
        <summary className="cursor-pointer text-gray-500">自定义面具</summary>
        <input
          value={value.type === 'custom' ? (value.customPrompt ?? '') : ''}
          onChange={e => onChange({ type: 'custom', customPrompt: e.target.value })}
          placeholder="一句话描述你的语气,如 我是处女座,说话带刺"
          className="mt-2 w-full rounded border border-gray-300 p-2"
          data-testid="custom-mask-input"
        />
      </details>
    </div>
  );
}
