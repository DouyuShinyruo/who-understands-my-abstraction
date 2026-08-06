import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import type { AppSettings, Provider } from '@/lib/types';
import { DATA_DIR } from './ensureDataDir';

const DEFAULTS: AppSettings = {
  provider: 'deepseek',
  baseUrl: 'https://api.deepseek.com',
  apiKey: '',
  model: 'deepseek-chat',
};

const PROVIDER_DEFAULTS: Record<Provider, { baseUrl: string; model: string }> = {
  deepseek: { baseUrl: 'https://api.deepseek.com', model: 'deepseek-chat' },
  openai: { baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  custom: { baseUrl: '', model: '' },
};

function file() {
  const base = process.env.DATA_DIR ?? DATA_DIR;
  return path.join(base, 'settings.json');
}

export interface PublicSettings {
  provider: Provider; baseUrl: string; model: string; hasKey: boolean;
}

export async function readSettings(): Promise<AppSettings & { hasKey: boolean }> {
  const fallbackKey = process.env.DEEPSEEK_API_KEY || process.env.OPENAI_API_KEY || '';
  try {
    const raw = await readFile(file(), 'utf8');
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const merged: AppSettings = { ...DEFAULTS, ...parsed };
    const apiKey = merged.apiKey || fallbackKey;
    return { ...merged, apiKey, hasKey: Boolean(apiKey) };
  } catch {
    return { ...DEFAULTS, apiKey: fallbackKey, hasKey: Boolean(fallbackKey) };
  }
}

export async function writeSettings(patch: Partial<AppSettings>): Promise<void> {
  const cur = await readSettings();
  const next: AppSettings = { ...cur, ...patch };
  if (patch.provider && patch.provider !== cur.provider) {
    next.baseUrl = PROVIDER_DEFAULTS[patch.provider].baseUrl;
    next.model = PROVIDER_DEFAULTS[patch.provider].model;
  }
  await mkdir(path.dirname(file()), { recursive: true });
  await writeFile(file(), JSON.stringify(next, null, 2), 'utf8');
}

export async function getPublicSettings(): Promise<PublicSettings> {
  const s = await readSettings();
  return { provider: s.provider, baseUrl: s.baseUrl, model: s.model, hasKey: s.hasKey };
}
