import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { LocalJsonSessionStore } from './localJson';
import type { Round } from '@/lib/types';

let dir: string;
let store: LocalJsonSessionStore;

beforeEach(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'sess-'));
  store = new LocalJsonSessionStore(dir);
});
afterEach(async () => { await rm(dir, { recursive: true, force: true }); });

describe('LocalJsonSessionStore', () => {
  it('creates, gets, lists', async () => {
    const s = await store.create({ name: '小明' });
    expect(s.id).toBeTruthy();
    expect(s.status).toBe('active');
    expect(s.rounds).toEqual([]);
    const got = await store.get(s.id);
    expect(got?.name).toBe('小明');
    const list = await store.list();
    expect(list).toHaveLength(1);
  });

  it('updates fields and bumps updatedAt', async () => {
    const s = await store.create({ name: 'a' });
    const before = s.updatedAt;
    await new Promise(r => setTimeout(r, 5));
    const u = await store.update(s.id, { status: 'cooled', farewellMessage: '撤了' });
    expect(u.status).toBe('cooled');
    expect(u.farewellMessage).toBe('撤了');
    expect(u.updatedAt >= before).toBe(true);
  });

  it('appends a round', async () => {
    const s = await store.create({ name: 'a' });
    const r: Round = { id: 'r1', theirMessage: 'hi', myReply: 'yo', chosenLevel: 'L1', generated: { l1: 'yo', l2: '', l3: '' }, timestamp: 't' };
    const u = await store.appendRound(s.id, r);
    expect(u.rounds).toHaveLength(1);
    const got = await store.get(s.id);
    expect(got?.rounds[0].theirMessage).toBe('hi');
  });

  it('deletes', async () => {
    const s = await store.create({ name: 'a' });
    await store.delete(s.id);
    expect(await store.get(s.id)).toBeNull();
  });

  it('skips a corrupt (non-JSON) .json file in list()', async () => {
    const s = await store.create({ name: '好' });
    await writeFile(path.join(dir, 'corrupt.json'), 'not-json{{{', 'utf8');
    const list = await store.list();
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe(s.id);
  });

  it('throws on missing session for update/append', async () => {
    await expect(store.update('nope', { name: 'x' })).rejects.toThrow();
    await expect(store.appendRound('nope', {} as Round)).rejects.toThrow();
  });
});
