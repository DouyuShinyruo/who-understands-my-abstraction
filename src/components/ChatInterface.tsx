'use client';
import { useState } from 'react';
import type { Session, Slot } from '@/lib/types';
import { api } from '@/lib/client/apiClient';
import { useSessionStore } from '@/store/sessionStore';
import { ReplyCard } from './ReplyCard';
import { MaskSelector } from './MaskSelector';
import { ProfileBuilder } from './ProfileBuilder';

const ACTIVE_CARDS: { slot: Slot; label: string }[] = [
  { slot: 'L1', label: 'L1 试探捧杀' },
  { slot: 'L2', label: 'L2 深度共鸣' },
  { slot: 'L3', label: 'L3 暧昧升温' },
];
const COOLED_CARDS: { slot: Slot; label: string }[] = [
  { slot: 'A', label: 'A 礼貌敷衍' },
  { slot: 'B', label: 'B 冷处理' },
];

export function ChatInterface({ session }: { session: Session }) {
  const reload = useSessionStore(s => s.load);
  const [their, setTheir] = useState('');
  const [myReply, setMyReply] = useState('');
  const [cards, setCards] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cooled = session.status === 'cooled';
  const cardSet = cooled ? COOLED_CARDS : ACTIVE_CARDS;

  const persistProfileMask = async (patch: Partial<Session>) => {
    await api.updateSession(session.id, patch);
    await reload();
  };

  const generate = async () => {
    if (!their.trim()) return;
    setLoading(true); setError(null); setCards({});
    try {
      await api.streamGenerate(session.id, their, (e: { slot?: Slot; delta?: string; done?: boolean; message?: string }) => {
        // SSE contract (Task 9/12): the generate route emits data:{message} (no slot) as a
        // terminal error frame — surface it instead of silently dropping it. The spurious
        // {slot:'L1',done:true} frame the route emits before the error has no delta → ignored.
        if (!e.slot) { setError(e.message ?? '生成失败,检查 API Key'); return; }
        const slot = e.slot; // capture after guard — TS resets narrowing inside the nested setCards closure
        if (e.delta) setCards(prev => ({ ...prev, [slot]: (prev[slot] ?? '') + e.delta! }));
      });
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '生成失败,检查 API Key');
    } finally { setLoading(false); }
  };

  const choose = (text: string) => setMyReply(text);

  const record = async () => {
    if (!their.trim() || !myReply.trim()) return;
    const chosenLevel = Object.entries(cards).find(([, t]) => t === myReply)?.[0] ?? 'custom';
    await api.recordRound(session.id, {
      theirMessage: their, myReply,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- dynamic level derived from cards
      chosenLevel: chosenLevel as any,
      generated: { l1: cards.L1 ?? '', l2: cards.L2 ?? '', l3: cards.L3 ?? '' },
    });
    await reload();
    setTheir(''); setMyReply(''); setCards({});
  };

  const goodbye = async () => {
    if (!confirm('真的要结束这场对话吗?')) return;
    await api.goodbye(session.id);
    await reload();
  };
  const revive = async () => { await api.revive(session.id); await reload(); };

  return (
    <div className="flex flex-col gap-3">
      {cooled && <div className="rounded bg-blue-50 text-blue-700 text-sm p-2">🧊 冷却中,回复将保持克制 <button onClick={revive} className="underline ml-2">重新热聊</button></div>}

      <ProfileBuilder value={session.targetProfile} onChange={p => persistProfileMask({ targetProfile: p })} />
      <MaskSelector value={session.mask} onChange={m => persistProfileMask({ mask: m })} />

      <textarea value={their} onChange={e => setTheir(e.target.value)} placeholder="对方刚说了什么"
        className="w-full rounded border border-gray-300 p-2 text-sm" rows={2} data-testid="their-input" />
      <button onClick={generate} disabled={loading || !their.trim()} className="rounded bg-pink-500 text-white px-4 py-2 disabled:opacity-50" data-testid="generate-btn">
        {loading ? '生成中…' : '生成回复'}
      </button>

      {error && <div className="text-red-500 text-sm">{error}</div>}

      <div className="grid gap-2">
        {cardSet.map(c => (
          <ReplyCard key={c.slot} slot={c.slot} label={c.label} text={cards[c.slot] ?? ''} loading={loading} onChoose={choose} />
        ))}
      </div>

      <textarea value={myReply} onChange={e => setMyReply(e.target.value)} placeholder="我的回复(选卡片自动填入,或自己发挥)"
        className="w-full rounded border border-gray-300 p-2 text-sm" rows={2} data-testid="myreply-input" />

      <div className="flex items-center justify-between">
        <button onClick={record} disabled={!their.trim() || !myReply.trim()} className="rounded bg-gray-900 text-white px-4 py-2 text-sm disabled:opacity-50">记录本轮</button>
        <button onClick={goodbye} className="text-sm text-gray-400 hover:text-red-500">D 离场</button>
      </div>
    </div>
  );
}
