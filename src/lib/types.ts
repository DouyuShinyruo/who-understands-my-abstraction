export type MaskType = 'insight_lotus' | 'gentle_knife' | 'rational_straight' | 'custom';
export type SessionStatus = 'active' | 'cooled';
export type ChosenLevel = 'L1' | 'L2' | 'L3' | 'custom';
export type Slot = 'L1' | 'L2' | 'L3' | 'A' | 'B';
export type Provider = 'deepseek' | 'openai' | 'custom';

export interface TargetProfile {
  rawText?: string;
  occupation?: string;
  mbti?: string;
  status?: string;
  tags: string[];
}

export interface MaskConfig {
  type: MaskType;
  customPrompt?: string; // required when type === 'custom'
}

export interface Round {
  id: string;
  theirMessage: string;
  myReply: string;
  chosenLevel: ChosenLevel;
  generated: { l1: string; l2: string; l3: string };
  timestamp: string;
}

export interface Session {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  status: SessionStatus;
  targetProfile: TargetProfile;
  mask: MaskConfig;
  rounds: Round[];
  farewellMessage?: string;
}

export interface AppSettings {
  provider: Provider;
  baseUrl: string;
  apiKey: string;
  model: string;
}
