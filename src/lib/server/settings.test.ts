import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { mkdtemp, rm, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { readSettings, writeSettings } from './settings';

let dir: string;
const ORIGINAL = path.join(process.cwd(), 'data');

beforeEach(async () => { dir = await mkdtemp(path.join(tmpdir(), 'set-')); });
afterEach(async () => { await rm(dir, { recursive: true, force: true }); });

describe('settings', () => {
  it('returns defaults when file missing', async () => {
    process.env.DATA_DIR = dir;
    const s = await readSettings();
    expect(s.provider).toBe('deepseek');
    expect(s.hasKey).toBe(false);
  });

  it('writes and reads back key (hasKey true, key not exposed via hasKey path)', async () => {
    process.env.DATA_DIR = dir;
    await writeSettings({ apiKey: 'sk-xxx', model: 'deepseek-chat' });
    const s = await readSettings();
    expect(s.apiKey).toBe('sk-xxx');
    expect(s.model).toBe('deepseek-chat');
    expect(s.hasKey).toBe(true);
  });
});
