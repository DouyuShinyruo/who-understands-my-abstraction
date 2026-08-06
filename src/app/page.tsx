'use client';
import { useEffect } from 'react';
import { useSessionStore } from '@/store/sessionStore';
import { SessionList } from '@/components/SessionList';
import { ChatInterface } from '@/components/ChatInterface';
import { HistoryDrawer } from '@/components/HistoryDrawer';

export default function Home() {
  const { sessions, activeId, load, create } = useSessionStore();
  useEffect(() => { load(); }, [load]);
  const active = sessions.find(s => s.id === activeId);

  return (
    <div className="flex h-screen">
      <SessionList />
      <main className="flex-1 overflow-auto p-4">
        {active ? (
          <div className="max-w-2xl mx-auto flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-semibold">{active.name}</h1>
              <HistoryDrawer session={active} />
            </div>
            <ChatInterface session={active} />
          </div>
        ) : (
          <div className="h-full flex items-center justify-center text-gray-400">
            <button onClick={() => create('新会话')} className="rounded bg-pink-500 text-white px-4 py-2">开始第一场对话</button>
          </div>
        )}
      </main>
    </div>
  );
}
