import { OpenAI } from 'openai';
import { buildSystemPrompt, SLOT_TAGS } from './promptTemplates';
import { DelimitedStreamParser } from './streamParser';
import { readSettings } from '../settings';
import type { GenerateEvent, GenerateOpts, LlmClient, LlmService } from './index';
import type { TargetProfile, MaskConfig, Round } from '@/lib/types';

export class OpenAICompatibleLlmService implements LlmService {
  constructor(private client: LlmClient) {}

  async *generateReply(opts: GenerateOpts): AsyncIterable<GenerateEvent> {
    const system = buildSystemPrompt({
      mask: opts.mask, status: opts.status, profile: opts.profile, history: opts.history,
    });
    const tagMap = opts.status === 'cooled' ? SLOT_TAGS.cooled : SLOT_TAGS.active;
    const parser = new DelimitedStreamParser(Object.keys(tagMap));
    const slotsDone = new Set<string>();
    for await (const chunk of this.client.chatStream(system, opts.theirMessage)) {
      for (const e of parser.feed(chunk)) {
        if (e.type === 'delta' && e.slot) {
          slotsDone.add(e.slot);
          yield { slot: e.slot, delta: e.delta };
        }
      }
    }
    for (const slot of Object.values(tagMap)) {
      if (slotsDone.has(slot)) yield { slot, done: true };
    }
  }

  async extractTags(rawText: string): Promise<string[]> {
    const system = '你是用户画像分析师。从下面简介中提炼 5 个最能代表其性格/痛点的关键词,每行一个,不要编号不要解释,严格 5 个。';
    const text = await this.client.chatOnce(system, rawText);
    return text.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 5);
  }

  async generateFarewell(opts: { profile: TargetProfile; mask: MaskConfig; history: Round[] }): Promise<string> {
    void opts; // farewell is intentionally context-free today
    const system = '生成一句不伤害对方、明确终止当前话题的客观离场借口(如"开会了""到站了"),只输出这一句话。';
    return this.client.chatOnce(system, '请生成离场语');
  }
}

/** Production factory: builds an LlmClient from current settings using the openai SDK. */
export async function createLlmService(): Promise<LlmService> {
  const s = await readSettings();
  if (!s.apiKey) throw new Error('NO_API_KEY');
  const openai = new OpenAI({ apiKey: s.apiKey, baseURL: s.baseUrl });
  const client: LlmClient = {
    async *chatStream(system, user) {
      const stream = await openai.chat.completions.create({
        model: s.model, stream: true, temperature: 0.9,
        messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
      });
      for await (const part of stream) {
        const delta = part.choices[0]?.delta?.content;
        if (delta) yield delta;
      }
    },
    async chatOnce(system, user) {
      const res = await openai.chat.completions.create({
        model: s.model, temperature: 0.7,
        messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
      });
      return res.choices[0]?.message?.content ?? '';
    },
  };
  return new OpenAICompatibleLlmService(client);
}
