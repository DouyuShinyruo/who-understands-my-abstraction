import { readFile, writeFile, readdir, unlink, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import type { Round, Session } from '@/lib/types';
import { SESSIONS_DIR } from '../ensureDataDir';

const DEFAULTS = (id: string): Omit<Session, 'name'> => ({
  id,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  status: 'active',
  targetProfile: { tags: [] },
  mask: { type: 'insight_lotus' },
  rounds: [],
});

export class LocalJsonSessionStore implements SessionStoreInterface {
  // dir defaults to <DATA_DIR>/sessions, resolved at construction so tests can
  // isolate via process.env.DATA_DIR; SESSIONS_DIR is the production default.
  constructor(private readonly dir: string = process.env.DATA_DIR
    ? path.join(process.env.DATA_DIR, 'sessions')
    : SESSIONS_DIR) {}

  private file(id: string) { return path.join(this.dir, `${id}.json`); }

  async list(): Promise<Session[]> {
    await mkdir(this.dir, { recursive: true });
    const files = (await readdir(this.dir)).filter(f => f.endsWith('.json'));
    const sessions = (await Promise.all(files.map(async f => {
      try {
        const raw = await readFile(path.join(this.dir, f), 'utf8');
        return JSON.parse(raw) as Session;
      } catch { return null; } // tolerate a single corrupt/unreadable file — mirror get()
    }))).filter((s): s is Session => s !== null);
    return sessions.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async get(id: string): Promise<Session | null> {
    try {
      const raw = await readFile(this.file(id), 'utf8');
      return JSON.parse(raw) as Session;
    } catch { return null; }
  }

  async create(data: Partial<Session>): Promise<Session> {
    const id = data.id ?? randomUUID();
    const clean = Object.fromEntries(
      Object.entries(data).filter(([, v]) => v !== undefined)
    ) as Partial<Session>;
    const session: Session = { ...DEFAULTS(id), ...clean, id } as Session;
    await mkdir(this.dir, { recursive: true });
    await this.write(session);
    return session;
  }

  async update(id: string, patch: Partial<Session>): Promise<Session> {
    const cur = await this.get(id);
    if (!cur) throw new Error(`session not found: ${id}`);
    const next: Session = { ...cur, ...patch, id, updatedAt: new Date().toISOString() };
    await this.write(next);
    return next;
  }

  async delete(id: string): Promise<void> {
    try { await unlink(this.file(id)); } catch { /* ignore */ }
  }

  async appendRound(id: string, round: Round): Promise<Session> {
    const cur = await this.get(id);
    if (!cur) throw new Error(`session not found: ${id}`);
    return this.update(id, { rounds: [...cur.rounds, round] });
  }

  private async write(session: Session) {
    await writeFile(this.file(session.id), JSON.stringify(session, null, 2), 'utf8');
  }
}

// local interface to avoid circular import with index.ts
interface SessionStoreInterface {
  list(): Promise<Session[]>;
  get(id: string): Promise<Session | null>;
  create(data: Partial<Session>): Promise<Session>;
  update(id: string, patch: Partial<Session>): Promise<Session>;
  delete(id: string): Promise<void>;
  appendRound(id: string, round: Round): Promise<Session>;
}
