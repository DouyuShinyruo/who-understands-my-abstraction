import { describe, it, expect, beforeEach } from '@jest/globals';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { POST } from './route';
import { LocalJsonSessionStore } from '@/lib/server/sessionStore/localJson';

const FALLBACK = '今天聊得很高兴,先撤啦';

beforeEach(async () => {
  process.env.DATA_DIR = await mkdtemp(path.join(tmpdir(), 'bye-'));
});

describe('POST /api/sessions/:id/goodbye', () => {
  it('404s on a missing session', async () => {
    const res = await POST(new Request('http://x/goodbye', { method: 'POST' }), {
      params: Promise.resolve({ id: 'nope' }),
    });
    expect(res.status).toBe(404);
  });

  it('cools down with the hardcoded fallback when no LLM service is available', async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- test-stub global
    delete (globalThis as any).__LLM_STUB_FAREWELL__;
    const store = new LocalJsonSessionStore();
    const s = await store.create({ name: 'x' });
    const res = await POST(new Request('http://x/goodbye', { method: 'POST' }), {
      params: Promise.resolve({ id: s.id }),
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.session.status).toBe('cooled');
    expect(json.farewell).toBe(FALLBACK);
    const stored = await store.get(s.id);
    expect(stored?.farewellMessage).toBe(FALLBACK);
  });

  it('uses the stub farewell when set', async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- test-stub global
    (globalThis as any).__LLM_STUB_FAREWELL__ = async () => '开会了';
    const store = new LocalJsonSessionStore();
    const s = await store.create({ name: 'x' });
    const res = await POST(new Request('http://x/goodbye', { method: 'POST' }), {
      params: Promise.resolve({ id: s.id }),
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.farewell).toBe('开会了');
    expect(json.session.status).toBe('cooled');
  });

  it('falls back to the hardcoded farewell when the LLM call throws', async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- test-stub global
    (globalThis as any).__LLM_STUB_FAREWELL__ = async () => { throw new Error('llm down'); };
    const store = new LocalJsonSessionStore();
    const s = await store.create({ name: 'x' });
    const res = await POST(new Request('http://x/goodbye', { method: 'POST' }), {
      params: Promise.resolve({ id: s.id }),
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.session.status).toBe('cooled');
    expect(json.farewell).toBe(FALLBACK);
  });
});
