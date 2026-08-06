import type { Slot } from '@/lib/types';

export interface ParserEvent {
  type: 'start' | 'delta';
  slot: Slot;
  delta?: string;
}

/**
 * Re-parses the full accumulated text on each feed() and emits only the
 * newly-added tail of each slot. A delimiter split across chunks is handled by
 * holding back a trailing partial delimiter: while the rest of a tag is still
 * missing, its opener characters are NOT absorbed into the previous slot's
 * content, so nothing spurious is emitted and no slot is ever corrupted.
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

  /** Longest suffix of text that is a proper prefix of some tag (a partial delimiter). */
  private trailingPartial(text: string): string {
    for (let len = text.length; len >= 1; len--) {
      const suffix = text.slice(-len);
      if (Object.keys(this.map).some((t) => t.startsWith(suffix) && t !== suffix)) {
        return suffix;
      }
    }
    return '';
  }

  private splitAll(text: string): { slot: Slot; text: string }[] {
    const tagPattern = Object.keys(this.map).map(escapeReg).join('|');
    if (!tagPattern) return [];
    // Hold back a trailing partial delimiter so its chars are not absorbed into
    // the previous slot's content; it is re-seen once the tag completes.
    const partial = this.trailingPartial(text);
    const effective = partial ? text.slice(0, -partial.length) : text;
    const parts = effective.split(new RegExp(`(${tagPattern})`, 'g'));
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
