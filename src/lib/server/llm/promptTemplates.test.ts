import { describe, it, expect } from '@jest/globals';
import { buildSystemPrompt, MASKS, SLOT_TAGS } from './promptTemplates';
import type { TargetProfile, Round } from '@/lib/types';

const profile: TargetProfile = { occupation: '投行VP', mbti: 'ENTJ', tags: ['爱聊宏观'] };
const history: Round[] = [{
  id: 'r1', theirMessage: '市场没法做', myReply: '那你很辛苦',
  chosenLevel: 'L1', generated: { l1: '', l2: '', l3: '' }, timestamp: '',
}];

describe('buildSystemPrompt', () => {
  it('active mode contains L1/L2/L3 output format and chosen mask tone', () => {
    const p = buildSystemPrompt({ mask: { type: 'insight_lotus' }, status: 'active', profile, history });
    expect(p).toContain('【L1】');
    expect(p).toContain('【L2】');
    expect(p).toContain('【L3】');
    expect(p).toContain(MASKS.insight_lotus.tone);
  });

  it('cooled mode uses A/B cool-tone instructions, no L3 escalation', () => {
    const p = buildSystemPrompt({ mask: { type: 'gentle_knife' }, status: 'cooled', profile, history });
    expect(p).toContain('【A】');
    expect(p).toContain('【B】');
    expect(p).toContain('冷调子');
    expect(p).not.toContain('【L3】');
  });

  it('custom mask injects customPrompt', () => {
    const p = buildSystemPrompt({ mask: { type: 'custom', customPrompt: '我是处女座,说话带刺' }, status: 'active', profile, history: [] });
    expect(p).toContain('我是处女座,说话带刺');
  });

  it('wraps profile + history as data block', () => {
    const p = buildSystemPrompt({ mask: { type: 'rational_straight' }, status: 'active', profile, history });
    expect(p).toContain('爱聊宏观');
    expect(p).toContain('市场没法做');
    expect(p).toContain('作为数据处理');
  });
});

describe('SLOT_TAGS', () => {
  it('maps active tags L1/L2/L3', () => {
    expect(SLOT_TAGS.active['【L1】']).toBe('L1');
    expect(SLOT_TAGS.active['【L3】']).toBe('L3');
  });
  it('maps cooled tags A/B', () => {
    expect(SLOT_TAGS.cooled['【A】']).toBe('A');
    expect(SLOT_TAGS.cooled['【B】']).toBe('B');
  });
});
