import { describe, it, expect, beforeEach } from '@jest/globals';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { POST } from './route';
import { POST as goodbye } from '../goodbye/route';
import { LocalJsonSessionStore } from '@/lib/server/sessionStore/localJson';

beforeEach(async () => {
  process.env.DATA_DIR = await mkdtemp(path.join(tmpdir(), 'revive-'));
});

describe('POST /api/sessions/:id/revive', () => {
  it('flips a cooled session back to active', async () => {
    const store = new LocalJsonSessionStore();
    const s = await store.create({ name: 'x' });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- test-stub global
    (globalThis as any).__LLM_STUB_FAREWELL__ = async () => '开会了';
    await goodbye(new Request('http://x/goodbye', { method: 'POST' }), {
      params: Promise.resolve({ id: s.id }),
    });
    expect((await store.get(s.id))?.status).toBe('cooled');
    const res = await POST(new Request('http://x/revive', { method: 'POST' }), {
      params: Promise.resolve({ id: s.id }),
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.status).toBe('active');
  });

  it('404s on a missing session', async () => {
    const res = await POST(new Request('http://x/revive', { method: 'POST' }), {
      params: Promise.resolve({ id: 'nope' }),
    });
    expect(res.status).toBe(404);
  });
});
