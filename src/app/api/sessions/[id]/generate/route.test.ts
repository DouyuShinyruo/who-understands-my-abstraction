import { describe, it, expect, beforeEach } from '@jest/globals';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { POST } from './route';
import { LocalJsonSessionStore } from '@/lib/server/sessionStore/localJson';
import { POST as createSession } from '../../route';

// Monkeypatch createLlmService via env to a deterministic stub.
function installStub() {
  // The route reads createLlmService from the module; we instead inject via a global.
  (globalThis as any).__LLM_STUB__ = async function* () {
    yield { slot: 'L1', delta: '你好' } as any;
    yield { slot: 'L1', done: true } as any;
  };
}

beforeEach(async () => {
  process.env.DATA_DIR = await mkdtemp(path.join(tmpdir(), 'gen-'));
  installStub();
});

describe('POST /api/sessions/:id/generate', () => {
  it('streams SSE events', async () => {
    const created = await (await createSession(new Request('http://x/api/sessions', { method: 'POST', body: JSON.stringify({ name: 'A' }) }))).json();
    const req = new Request(`http://x/api/sessions/${created.id}/generate`, {
      method: 'POST', body: JSON.stringify({ theirMessage: '嗨' }),
    });
    const res = await POST(req, { params: Promise.resolve({ id: created.id }) });
    expect(res.headers.get('content-type')).toContain('text/event-stream');
    const text = await res.text();
    expect(text).toContain('data: ');
    expect(text).toContain('"slot":"L1"');
  });
});
