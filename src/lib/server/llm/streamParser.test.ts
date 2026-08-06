import { describe, it, expect } from '@jest/globals';
import { DelimitedStreamParser } from './streamParser';
import type { ParserEvent } from './streamParser';

function collect(p: DelimitedStreamParser, chunk: string) {
  const events: ParserEvent[] = [];
  for (const e of p.feed(chunk)) events.push(e);
  return events;
}

describe('DelimitedStreamParser', () => {
  it('emits start + delta per slot as chunks arrive', () => {
    const p = new DelimitedStreamParser(['【L1】', '【L2】', '【L3】']);
    expect(collect(p, '')).toEqual([]);
    expect(collect(p, '【L1】你好')).toEqual([
      { type: 'start', slot: 'L1' }, { type: 'delta', slot: 'L1', delta: '你好' },
    ]);
    expect(collect(p, '【L2】世界')).toEqual([
      { type: 'start', slot: 'L2' }, { type: 'delta', slot: 'L2', delta: '世界' },
    ]);
    expect(p.slots).toEqual({ L1: '你好', L2: '世界' });
  });

  it('handles a delimiter split across chunks (nothing emitted until complete)', () => {
    const p = new DelimitedStreamParser(['【L1】']);
    expect(collect(p, '【L1')).toEqual([]); // partial delimiter held, nothing emitted yet
    expect(collect(p, '】你好')).toEqual([
      { type: 'start', slot: 'L1' }, { type: 'delta', slot: 'L1', delta: '你好' },
    ]);
    expect(p.slots.L1).toBe('你好');
  });

  it('ignores preamble before the first tag', () => {
    const p = new DelimitedStreamParser(['【L1】', '【L2】']);
    const ev = collect(p, '模型废话\n【L1】正式');
    expect(ev).toContainEqual({ type: 'start', slot: 'L1' });
    expect(p.slots.L1).toBe('正式');
  });

  it('works for cooled A/B tags', () => {
    const p = new DelimitedStreamParser(['【A】', '【B】']);
    collect(p, '【A】冷【B】处理');
    expect(p.slots).toEqual({ A: '冷', B: '处理' });
  });

  it('does not absorb a straddling delimiter into the previous slot', () => {
    const p = new DelimitedStreamParser(['【A】', '【B】']);
    expect(collect(p, '【A】冷')).toEqual([
      { type: 'start', slot: 'A' }, { type: 'delta', slot: 'A', delta: '冷' },
    ]);
    expect(collect(p, '【B')).toEqual([]); // partial delimiter held back, NOT slot-A content
    expect(p.slots).toEqual({ A: '冷' });
    expect(collect(p, '】处理')).toEqual([
      { type: 'start', slot: 'B' }, { type: 'delta', slot: 'B', delta: '处理' },
    ]);
    expect(p.slots).toEqual({ A: '冷', B: '处理' });
  });
});
