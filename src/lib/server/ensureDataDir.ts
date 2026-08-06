import { mkdir } from 'node:fs/promises';
import path from 'node:path';

export const DATA_DIR = path.resolve(process.cwd(), 'data');
export const SESSIONS_DIR = path.join(DATA_DIR, 'sessions');
export const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');

export async function ensureDataDir() {
  await mkdir(SESSIONS_DIR, { recursive: true });
}
