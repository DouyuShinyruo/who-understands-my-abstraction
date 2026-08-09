'use client';
import { useState } from 'react';
import type { Session } from '@/lib/types';

export function HistoryDrawer({ session }: { session: Session }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="text-xs text-muted underline hover:text-foreground">
        复盘历史
      </button>
      {open && (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/40 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div className="h-full w-80 overflow-auto bg-background p-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="mb-3 text-sm font-semibold">复盘 · {session.name}</h3>
            {session.rounds.length === 0 && <p className="text-xs text-muted">暂无记录</p>}
            {session.rounds.map((r) => (
              <div key={r.id} className="mb-3 border-b border-border pb-2">
                <div className="text-xs text-muted">对方:{r.theirMessage}</div>
                <div className="text-sm">
                  我:{r.myReply}{' '}
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-2">[{r.chosenLevel}]</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
