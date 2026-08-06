import type { Round, Session } from '@/lib/types';
import { LocalJsonSessionStore } from './localJson';

export interface SessionStore {
  list(): Promise<Session[]>;
  get(id: string): Promise<Session | null>;
  create(data: Partial<Session>): Promise<Session>;
  update(id: string, patch: Partial<Session>): Promise<Session>;
  delete(id: string): Promise<void>;
  appendRound(id: string, round: Round): Promise<Session>;
}

export function createSessionStore(): SessionStore {
  return new LocalJsonSessionStore();
}
