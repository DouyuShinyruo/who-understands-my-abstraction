import { describe, it, expect, beforeEach } from '@jest/globals';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { POST } from './route';
import { LocalJsonSessionStore } from '@/lib/server/sessionStore/localJson';

beforeEach(async () => {
  process.env.DATA_DIR = await mkdtemp(path.join(tmpdir(), 'rounds-'));
});

describe('POST /api/sessions/:id/rounds', () => {
  it('appends a round', async () => {
    const store = new LocalJsonSessionStore();
    const s = await store.create({ name: 'x' });
    const res = await POST(
      new Request('http://x/rounds', {
        method: 'POST',
        body: JSON.stringify({ theirMessage: '嗨', myReply: '哈哈', chosenLevel: 'L1' }),
      }),
      { params: Promise.resolve({ id: s.id }) },
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.rounds).toHaveLength(1);
    expect(json.rounds[0].theirMessage).toBe('嗨');
    expect(json.rounds[0].myReply).toBe('哈哈');
    expect(json.rounds[0].chosenLevel).toBe('L1');
  });

  it('404s on a missing session', async () => {
    const res = await POST(
      new Request('http://x/rounds', { method: 'POST', body: JSON.stringify({ theirMessage: '嗨' }) }),
      { params: Promise.resolve({ id: 'nope' }) },
    );
    expect(res.status).toBe(404);
  });
});
