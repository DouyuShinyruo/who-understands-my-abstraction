import { create } from 'zustand';
import type { Session } from '@/lib/types';
import { api } from '@/lib/client/apiClient';

function errorMessage(e: unknown, fallback: string): string {
  return e instanceof Error && e.message ? e.message : fallback;
}

interface SessionState {
  sessions: Session[];
  activeId: string | null;
  loading: boolean;
  error?: string | null;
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
    set({ loading: true, error: null });
    try {
      const sessions = await api.listSessions();
      set({ sessions, activeId: get().activeId ?? sessions[0]?.id ?? null });
    } catch (e: unknown) {
      set({ error: errorMessage(e, '加载失败') });
      throw e;
    } finally {
      set({ loading: false });
    }
  },
  setActive: (id) => set({ activeId: id }),
  create: async (name) => {
    set({ loading: true, error: null });
    try {
      const s = await api.createSession({ name: name ?? '新会话' });
      set({ sessions: [s, ...get().sessions], activeId: s.id });
      return s;
    } catch (e: unknown) {
      set({ error: errorMessage(e, '创建失败') });
      throw e;
    } finally {
      set({ loading: false });
    }
  },
  remove: async (id) => {
    set({ loading: true, error: null });
    try {
      await api.deleteSession(id);
      const sessions = get().sessions.filter(s => s.id !== id);
      set({ sessions, activeId: get().activeId === id ? sessions[0]?.id ?? null : get().activeId });
    } catch (e: unknown) {
      set({ error: errorMessage(e, '删除失败') });
      throw e;
    } finally {
      set({ loading: false });
    }
  },
  active: () => get().sessions.find(s => s.id === get().activeId),
}));
