'use client';
import { useState } from 'react';
import type { Session } from '@/lib/types';

export function HistoryDrawer({ session }: { session: Session }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="text-xs text-gray-500 underline">复盘历史</button>
      {open && (
        <div className="fixed inset-0 bg-black/40 flex justify-end" onClick={() => setOpen(false)}>
          <div className="bg-white w-80 h-full overflow-auto p-3" onClick={e => e.stopPropagation()}>
            <h3 className="font-semibold mb-2">复盘 · {session.name}</h3>
            {session.rounds.length === 0 && <p className="text-sm text-gray-400">暂无记录</p>}
            {session.rounds.map(r => (
              <div key={r.id} className="mb-3 border-b border-gray-100 pb-2">
                <div className="text-xs text-gray-500">对方:{r.theirMessage}</div>
                <div className="text-sm">我:{r.myReply} <span className="text-gray-400">[{r.chosenLevel}]</span></div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
