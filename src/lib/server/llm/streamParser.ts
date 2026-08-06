import type { Slot } from '@/lib/types';

export interface ParserEvent {
  type: 'start' | 'delta';
  slot: Slot;
  delta?: string;
}

/**
 * Re-parses the full accumulated text on each feed() and emits only the
 * newly-added tail of each slot. Delimiters split across chunks are handled
 * naturally: a partial trailing delimiter matches no complete tag, so nothing
 * is emitted for it until the rest of the delimiter arrives.
 */
export class DelimitedStreamParser {
  private full = '';
  private emitted: Partial<Record<Slot, string>> = {};
  public readonly slots: Partial<Record<Slot, string>> = {};
  private readonly map: Record<string, Slot>;

  constructor(tags: string[]) {
    this.map = {};
    for (const t of tags) {
      // tag like '【L1】' -> slot 'L1'
      this.map[t] = t.slice(1, -1) as Slot;
    }
  }

  private splitAll(text: string): { slot: Slot; text: string }[] {
    const tagPattern = Object.keys(this.map).map(escapeReg).join('|');
    if (!tagPattern) return [];
    const parts = text.split(new RegExp(`(${tagPattern})`, 'g'));
    const out: { slot: Slot; text: string }[] = [];
    // parts: [preamble?, tag, content, tag, content, ...]; preamble (parts[0]) is ignored.
    for (let i = 1; i < parts.length; i += 2) {
      out.push({ slot: this.map[parts[i]], text: parts[i + 1] ?? '' });
    }
    return out;
  }

  *feed(chunk: string): Generator<ParserEvent> {
    this.full += chunk;
    for (const { slot, text } of this.splitAll(this.full)) {
      const prev = this.emitted[slot] ?? '';
      if (text.length > prev.length) {
        if (!(slot in this.emitted)) yield { type: 'start', slot };
        const delta = text.slice(prev.length);
        this.emitted[slot] = text;
        this.slots[slot] = text;
        yield { type: 'delta', slot, delta };
      }
    }
  }
}

function escapeReg(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
