import { NextResponse } from 'next/server';
import { createLlmService } from '@/lib/server/llm/openaiCompatible';

export async function POST(request: Request) {
  const { rawText } = await request.json().catch(() => ({}));
  if (!rawText) return NextResponse.json({ error: 'rawText required' }, { status: 400 });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- test-stub global
  const stub = (globalThis as any).__LLM_STUB_TAGS__ as ((s: string) => Promise<string[]>) | undefined;
  const svc = stub ? { extractTags: stub } : await createLlmService();
  const tags = await svc.extractTags(String(rawText));
  return NextResponse.json({ tags });
}
