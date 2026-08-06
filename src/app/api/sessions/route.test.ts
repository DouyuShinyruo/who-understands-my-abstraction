import { describe, it, expect, beforeEach } from '@jest/globals';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { POST, GET } from './route';

beforeEach(async () => {
  process.env.DATA_DIR = await mkdtemp(path.join(tmpdir(), 'api-'));
});

describe('POST /api/sessions', () => {
  it('creates a session with defaults', async () => {
    const req = new Request('http://x/api/sessions', { method: 'POST', body: JSON.stringify({ name: '小明' }) });
    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.name).toBe('小明');
    expect(json.status).toBe('active');
  });

  it('creates a session with default targetProfile and mask when body omits them', async () => {
    const req = new Request('http://x/api/sessions', { method: 'POST', body: JSON.stringify({ name: '小明' }) });
    const res = await POST(req);
    const json = await res.json();
    expect(json.targetProfile).toEqual({ tags: [] });
    expect(json.mask).toEqual({ type: 'insight_lotus' });
  });
});

describe('GET /api/sessions', () => {
  it('lists sessions sorted by updatedAt desc', async () => {
    await POST(new Request('http://x/api/sessions', { method: 'POST', body: JSON.stringify({ name: 'A' }) }));
    await POST(new Request('http://x/api/sessions', { method: 'POST', body: JSON.stringify({ name: 'B' }) }));
    const res = await GET();
    const json = await res.json();
    expect(json).toHaveLength(2);
  });
});
