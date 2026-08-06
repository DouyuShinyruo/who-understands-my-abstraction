import type { MaskConfig, Round, SessionStatus, Slot, TargetProfile } from '@/lib/types';

export interface GenerateEvent {
  slot: Slot;
  delta?: string;
  done?: boolean;
}

export interface GenerateOpts {
  profile: TargetProfile;
  mask: MaskConfig;
  history: Round[];
  theirMessage: string;
  status: SessionStatus;
}

export interface LlmService {
  generateReply(opts: GenerateOpts): AsyncIterable<GenerateEvent>;
  extractTags(rawText: string): Promise<string[]>;
  generateFarewell(opts: { profile: TargetProfile; mask: MaskConfig; history: Round[] }): Promise<string>;
}

export interface LlmClient {
  chatStream(system: string, user: string): AsyncIterable<string>;
  chatOnce(system: string, user: string): Promise<string>;
}
