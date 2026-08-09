'use client';
import Link from 'next/link';
import { useSessionStore } from '@/store/sessionStore';

export function SessionList() {
  const { sessions, activeId, setActive, create, remove } = useSessionStore();
  return (
    <aside className="flex w-44 shrink-0 flex-col border-r border-border bg-surface">
      <button
        onClick={() => create('新会话')}
        className="m-2 rounded-lg border border-dashed border-border py-1.5 text-xs font-semibold text-muted transition-colors hover:border-accent-border hover:text-foreground"
      >
        ＋ 新建会话
      </button>
      <div className="flex-1 overflow-auto px-1.5">
        {sessions.map((s) => (
          <div
            key={s.id}
            onClick={() => setActive(s.id)}
            className={`group flex cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-xs ${
              s.id === activeId ? 'bg-accent-tint font-semibold text-accent-ink' : 'text-muted hover:bg-background hover:text-foreground'
            }`}
          >
            <span className="truncate">{s.status === 'cooled' ? '🧊 ' : ''}{s.name}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                remove(s.id);
              }}
              className="text-muted-2 opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
              aria-label={`删除 ${s.name}`}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <div className="m-2 flex flex-col gap-1 border-t border-border pt-2">
        <Link
          href="/settings"
          className="rounded-md px-2.5 py-1.5 text-center text-xs text-muted transition-colors hover:bg-background hover:text-foreground"
        >
          ⚙ 设置
        </Link>
      </div>
    </aside>
  );
}
