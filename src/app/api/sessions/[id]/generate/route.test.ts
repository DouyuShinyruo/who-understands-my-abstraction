import { describe, it, expect, beforeEach } from '@jest/globals';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { POST } from './route';
import { POST as createSession } from '../../route';
import type { GenerateEvent } from '@/lib/server/llm';

// Monkeypatch createLlmService via a deterministic global stub.
function installStub() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- test-stub global
  (globalThis as any).__LLM_STUB__ = async function* (): AsyncGenerator<GenerateEvent> {
    yield { slot: 'L1', delta: '你好' };
    yield { slot: 'L1', done: true };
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

  it('sanitizes the error frame (no raw error-message leak)', async () => {
    const secret = 'sk-auth-leak-12345';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- test-stub global
    (globalThis as any).__LLM_STUB__ = async function* (): AsyncGenerator<GenerateEvent> {
      throw new Error(`authentication failed with key ${secret}`);
    };
    const created = await (await createSession(new Request('http://x/api/sessions', { method: 'POST', body: JSON.stringify({ name: 'A' }) }))).json();
    const req = new Request(`http://x/api/sessions/${created.id}/generate`, {
      method: 'POST', body: JSON.stringify({ theirMessage: '嗨' }),
    });
    const res = await POST(req, { params: Promise.resolve({ id: created.id }) });
    const text = await res.text();
    expect(text).toContain('data: {"slot":"L1","done":true}');
    expect(text).toContain('event: error');
    expect(text).toContain('生成失败,请检查 API Key 设置');
    expect(text).not.toContain(secret);
  });
});
