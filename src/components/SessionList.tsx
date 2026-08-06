'use client';
import Link from 'next/link';
import { useSessionStore } from '@/store/sessionStore';

export function SessionList() {
  const { sessions, activeId, setActive, create, remove } = useSessionStore();
  return (
    <aside className="w-56 shrink-0 border-r border-gray-200 flex flex-col">
      <button onClick={() => create('新会话')} className="m-2 rounded bg-pink-500 text-white py-1.5 text-sm">+ 新建会话</button>
      <div className="flex-1 overflow-auto">
        {sessions.map(s => (
          <div key={s.id} onClick={() => setActive(s.id)}
            className={`px-3 py-2 cursor-pointer flex items-center justify-between ${s.id === activeId ? 'bg-pink-50' : ''}`}>
            <span className="text-sm truncate">{s.status === 'cooled' ? '🧊 ' : ''}{s.name}</span>
            <button onClick={(e) => { e.stopPropagation(); remove(s.id); }} className="text-gray-300 hover:text-red-500 text-xs">×</button>
          </div>
        ))}
      </div>
      <Link href="/settings" className="m-2 rounded border border-gray-200 text-gray-600 hover:bg-gray-100 py-1.5 text-sm text-center">⚙️ 设置</Link>
    </aside>
  );
}
