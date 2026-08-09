'use client';
import { useEffect } from 'react';
import { useSessionStore } from '@/store/sessionStore';
import { SessionList } from '@/components/SessionList';
import { ChatInterface } from '@/components/ChatInterface';
import { HistoryDrawer } from '@/components/HistoryDrawer';
import { ThemeToggle } from '@/components/ui';

export default function Home() {
  const { sessions, activeId, load, create } = useSessionStore();
  useEffect(() => {
    load();
  }, [load]);
  const active = sessions.find((s) => s.id === activeId);

  return (
    <div className="flex h-screen">
      <SessionList />
      <main className="flex-1 overflow-auto">
        {active ? (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-border px-5 py-2.5">
              <div className="flex items-baseline gap-2">
                <h1 className="text-sm font-semibold">{active.name}</h1>
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-2">
                  第 {active.rounds.length + 1} 轮 · {active.status}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <HistoryDrawer session={active} />
                <ThemeToggle />
              </div>
            </div>
            <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-3 p-5">
              <ChatInterface session={active} />
            </div>
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3">
            <p className="text-sm text-muted">还没有会话</p>
            <button
              onClick={() => create('新会话')}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-strong"
            >
              开始第一场对话
            </button>
            <ThemeToggle />
          </div>
        )}
      </main>
    </div>
  );
}
