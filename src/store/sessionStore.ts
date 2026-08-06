import { create } from 'zustand';
import type { Session } from '@/lib/types';
import { api } from '@/lib/client/apiClient';

interface SessionState {
  sessions: Session[];
  activeId: string | null;
  loading: boolean;
  load: () => Promise<void>;
  setActive: (id: string) => void;
  create: (name?: string) => Promise<Session>;
  remove: (id: string) => Promise<void>;
  active: () => Session | undefined;
}

export const useSessionStore = create<SessionState>((set, get) => ({
  sessions: [],
  activeId: null,
  loading: false,
  load: async () => {
    set({ loading: true });
    const sessions = await api.listSessions();
    set({ sessions, loading: false, activeId: get().activeId ?? sessions[0]?.id ?? null });
  },
  setActive: (id) => set({ activeId: id }),
  create: async (name) => {
    const s = await api.createSession({ name: name ?? '新会话' });
    set({ sessions: [s, ...get().sessions], activeId: s.id });
    return s;
  },
  remove: async (id) => {
    await api.deleteSession(id);
    const sessions = get().sessions.filter(s => s.id !== id);
    set({ sessions, activeId: get().activeId === id ? sessions[0]?.id ?? null : get().activeId });
  },
  active: () => get().sessions.find(s => s.id === get().activeId),
}));
