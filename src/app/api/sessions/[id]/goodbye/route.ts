import { NextResponse } from 'next/server';
import { LocalJsonSessionStore } from '@/lib/server/sessionStore/localJson';
import { createLlmService } from '@/lib/server/llm/openaiCompatible';

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = new LocalJsonSessionStore();
  const session = await store.get(id);
  if (!session) return NextResponse.json({ error: 'not found' }, { status: 404 });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- test-stub global
  const stub = (globalThis as any).__LLM_STUB_FAREWELL__ as ((o: any) => Promise<string>) | undefined;
  let farewell = '今天聊得很高兴,先撤啦';
  try {
    const svc = stub ? { generateFarewell: stub } : await createLlmService();
    if (svc) farewell = await svc.generateFarewell({ profile: session.targetProfile, mask: session.mask, history: session.rounds });
  } catch {
    // keep the fallback farewell; goodbye must never fail to cool down
  }
  const updated = await store.update(id, { status: 'cooled', farewellMessage: farewell });
  return NextResponse.json({ session: updated, farewell });
}
