import type { Session, AppSettings, Provider, Slot } from '@/lib/types';

export const api = {
  async listSessions(): Promise<Session[]> {
    return fetch('/api/sessions').then(r => r.json());
  },
  async createSession(body: Partial<Session>): Promise<Session> {
    return fetch('/api/sessions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json());
  },
  async updateSession(id: string, patch: Partial<Session>): Promise<Session> {
    return fetch(`/api/sessions/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) }).then(r => r.json());
  },
  async deleteSession(id: string): Promise<void> {
    await fetch(`/api/sessions/${id}`, { method: 'DELETE' });
  },
  async recordRound(id: string, round: any): Promise<Session> {
    return fetch(`/api/sessions/${id}/rounds`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(round) }).then(r => r.json());
  },
  async goodbye(id: string): Promise<{ session: Session; farewell: string }> {
    return fetch(`/api/sessions/${id}/goodbye`, { method: 'POST' }).then(r => r.json());
  },
  async revive(id: string): Promise<Session> {
    return fetch(`/api/sessions/${id}/revive`, { method: 'POST' }).then(r => r.json());
  },
  async extractTags(rawText: string): Promise<string[]> {
    return fetch('/api/profile/extract', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rawText }) }).then(r => r.json()).then(j => j.tags);
  },
  async getSettings(): Promise<{ provider: Provider; baseUrl: string; model: string; hasKey: boolean }> {
    return fetch('/api/settings').then(r => r.json());
  },
  async saveSettings(patch: Partial<AppSettings>): Promise<void> {
    await fetch('/api/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) });
  },
  /** SSE stream consumer for /generate. Calls onEvent per server event. */
  async streamGenerate(id: string, theirMessage: string, onEvent: (e: { slot: Slot; delta?: string; done?: boolean }) => void): Promise<void> {
    const res = await fetch(`/api/sessions/${id}/generate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ theirMessage }) });
    if (!res.body) throw new Error('no stream');
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const parts = buf.split('\n\n');
      buf = parts.pop() ?? '';
      for (const part of parts) {
        const line = part.split('\n').find(l => l.startsWith('data: '));
        if (line) onEvent(JSON.parse(line.slice(6)));
      }
    }
  },
};
