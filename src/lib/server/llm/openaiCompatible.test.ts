import { describe, it, expect } from '@jest/globals';
import { OpenAICompatibleLlmService } from './openaiCompatible';
import type { LlmClient, GenerateEvent } from './index';
import type { TargetProfile, Round } from '@/lib/types';

function stubClient(chunks: string[]): LlmClient {
  return {
    async *chatStream(_s, _u) { for (const c of chunks) yield c; },
    async chatOnce() { return '冷处理句'; },
  };
}
const profile: TargetProfile = { tags: ['高认知'] };

async function collect(it: AsyncIterable<GenerateEvent>) {
  const bySlot: Record<string, string> = {};
  const events: GenerateEvent[] = [];
  for await (const e of it) {
    events.push(e);
    if (e.delta) bySlot[e.slot] = (bySlot[e.slot] ?? '') + e.delta;
  }
  return { bySlot, events };
}

describe('OpenAICompatibleLlmService', () => {
  it('generateReply parses streamed delimiters into slot events + done', async () => {
    const svc = new OpenAICompatibleLlmService(stubClient(['【L1】你好', '【L2】共', '鸣【L3】暖']));
    const { bySlot, events } = await collect(svc.generateReply({ profile, mask: { type: 'insight_lotus' }, history: [], theirMessage: '嗨', status: 'active' }));
    expect(bySlot).toEqual({ L1: '你好', L2: '共鸣', L3: '暖' });
    expect(events.some(e => e.done)).toBe(true); // a done event is emitted per slot
  });

  it('cooled status yields only A/B slots', async () => {
    const svc = new OpenAICompatibleLlmService(stubClient(['【A】敷衍【B】冷']));
    const { bySlot } = await collect(svc.generateReply({ profile, mask: { type: 'gentle_knife' }, history: [], theirMessage: '嗨', status: 'cooled' }));
    expect(bySlot).toEqual({ A: '敷衍', B: '冷' });
  });

  it('extractTags splits a newline list and caps at 5', async () => {
    const svc = new OpenAICompatibleLlmService({ async chatOnce() { return '投行\n宏观\n焦虑\n骄傲\n孤独\n多余'; }, async *chatStream() {} });
    const tags = await svc.extractTags('某简介');
    expect(tags).toEqual(['投行', '宏观', '焦虑', '骄傲', '孤独']);
  });

  it('generateFarewell returns a short string', async () => {
    const svc = new OpenAICompatibleLlmService(stubClient([]));
    const f = await svc.generateFarewell({ profile, mask: { type: 'rational_straight' }, history: [] });
    expect(f).toBe('冷处理句');
  });
});
