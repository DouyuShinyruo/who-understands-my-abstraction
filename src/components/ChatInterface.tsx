'use client';
import { useState } from 'react';
import type { Session, Slot } from '@/lib/types';
import { api } from '@/lib/client/apiClient';
import { useSessionStore } from '@/store/sessionStore';
import { ReplyCard } from './ReplyCard';
import { MaskSelector } from './MaskSelector';
import { ProfileBuilder } from './ProfileBuilder';
import { Banner, Button, Chip, Textarea } from './ui';

const ACTIVE_CARDS: { slot: Slot; label: string }[] = [
  { slot: 'L1', label: 'L1 · 试探捧杀' },
  { slot: 'L2', label: 'L2 · 深度共鸣' },
  { slot: 'L3', label: 'L3 · 暧昧升温' },
];
const COOLED_CARDS: { slot: Slot; label: string }[] = [
  { slot: 'A', label: 'A · 礼貌敷衍' },
  { slot: 'B', label: 'B · 冷处理' },
];

export function ChatInterface({ session }: { session: Session }) {
  const reload = useSessionStore((s) => s.load);
  const [their, setTheir] = useState('');
  const [myReply, setMyReply] = useState('');
  const [cards, setCards] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const cooled = session.status === 'cooled';
  const cardSet = cooled ? COOLED_CARDS : ACTIVE_CARDS;
  const p = session.targetProfile;
  const hasProfile = p.tags.length + (p.occupation ? 1 : 0) + (p.mbti ? 1 : 0) + (p.status ? 1 : 0) > 0;

  const persistProfileMask = async (patch: Partial<Session>) => {
    await api.updateSession(session.id, patch);
    await reload();
  };

  const generate = async () => {
    if (!their.trim()) return;
    setLoading(true);
    setError(null);
    setCards({});
    try {
      await api.streamGenerate(session.id, their, (e: { slot?: Slot; delta?: string; done?: boolean; message?: string }) => {
        // SSE contract: the generate route emits data:{message} (no slot) as a
        // terminal error frame — surface it instead of silently dropping it.
        if (!e.slot) {
          setError(e.message ?? '生成失败,检查 API Key');
          return;
        }
        const slot = e.slot;
        if (e.delta) setCards((prev) => ({ ...prev, [slot]: (prev[slot] ?? '') + e.delta! }));
      });
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '生成失败,检查 API Key');
    } finally {
      setLoading(false);
    }
  };

  const choose = (text: string) => setMyReply(text);

  const record = async () => {
    if (!their.trim() || !myReply.trim()) return;
    const chosenLevel = Object.entries(cards).find(([, t]) => t === myReply)?.[0] ?? 'custom';
    await api.recordRound(session.id, {
      theirMessage: their,
      myReply,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- dynamic level derived from cards
      chosenLevel: chosenLevel as any,
      generated: { l1: cards.L1 ?? '', l2: cards.L2 ?? '', l3: cards.L3 ?? '' },
    });
    await reload();
    setTheir('');
    setMyReply('');
    setCards({});
  };

  const goodbye = async () => {
    if (!confirm('真的要结束这场对话吗?')) return;
    await api.goodbye(session.id);
    await reload();
  };
  const revive = async () => {
    await api.revive(session.id);
    await reload();
  };

  const statusText = `${hasProfile ? '画像 ✓' : '画像 –'} · 面具 ✓ · ${their.trim() ? '待生成' : '待输入'}`;

  return (
    <div className="flex flex-col gap-3">
      {cooled && (
        <Banner tone="info">
          🧊 冷却中,回复将保持克制
          <button onClick={revive} className="ml-2 underline">重新热聊</button>
        </Banner>
      )}

      {/* Context chip bar */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2">
        <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-muted-2">画像</span>
        {hasProfile ? (
          <>
            {p.tags.map((t) => (
              <Chip key={t} onEdit={() => setEditOpen(true)}>
                {t}
              </Chip>
            ))}
            {p.occupation ? <Chip onEdit={() => setEditOpen(true)}>{p.occupation}</Chip> : null}
            {p.mbti ? <Chip onEdit={() => setEditOpen(true)}>{p.mbti}</Chip> : null}
            {p.status ? <Chip onEdit={() => setEditOpen(true)}>{p.status}</Chip> : null}
          </>
        ) : (
          <button onClick={() => setEditOpen(true)} className="text-xs text-accent-ink underline">
            粘贴对方简介来建画像
          </button>
        )}
        <span className="mx-1 ml-auto font-mono text-[10px] uppercase tracking-wider text-muted-2">面具</span>
        <Chip active onClick={() => setEditOpen(true)}>
          🎭 {session.mask.type}
        </Chip>
      </div>

      {/* Collapsible edit panel */}
      {editOpen && (
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-3">
          <ProfileBuilder value={session.targetProfile} onChange={(p2) => persistProfileMask({ targetProfile: p2 })} />
          <MaskSelector value={session.mask} onChange={(m) => persistProfileMask({ mask: m })} />
          <button onClick={() => setEditOpen(false)} className="self-start text-xs text-muted hover:text-foreground">
            收起
          </button>
        </div>
      )}

      <Textarea
        value={their}
        onChange={(e) => setTheir(e.target.value)}
        placeholder="对方刚说了什么……"
        label="▸ 对方刚说了什么"
        rows={2}
        data-testid="their-input"
      />

      <div className="flex items-center justify-between gap-3">
        <Button onClick={generate} disabled={loading || !their.trim()} data-testid="generate-btn">
          {loading ? '生成中…' : '⚡ 生成回复'}
        </Button>
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-2">{statusText}</span>
      </div>

      {error && <Banner tone="danger">{error}</Banner>}

      <div className="grid gap-2">
        {cardSet.map((c) => (
          <ReplyCard
            key={c.slot}
            slot={c.slot}
            label={c.label}
            text={cards[c.slot] ?? ''}
            loading={loading}
            active={myReply !== '' && cards[c.slot] === myReply}
            onChoose={choose}
          />
        ))}
      </div>

      <Textarea
        value={myReply}
        onChange={(e) => setMyReply(e.target.value)}
        placeholder="我的回复(选卡片自动填入,或自己发挥)"
        label="▸ 我的回复"
        rows={2}
        data-testid="myreply-input"
      />

      <div className="flex items-center justify-between">
        <Button variant="ink" size="sm" onClick={record} disabled={!their.trim() || !myReply.trim()}>
          记录本轮
        </Button>
        <button onClick={goodbye} className="text-xs text-muted transition-colors hover:text-danger">
          D 离场
        </button>
      </div>
    </div>
  );
}
