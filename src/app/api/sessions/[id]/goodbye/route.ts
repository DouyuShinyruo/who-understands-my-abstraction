import { NextResponse } from 'next/server';
import { LocalJsonSessionStore } from '@/lib/server/sessionStore/localJson';
import { createLlmService } from '@/lib/server/llm/openaiCompatible';

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = new LocalJsonSessionStore();
  const session = await store.get(id);
  if (!session) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const stub = (globalThis as any).__LLM_STUB_FAREWELL__ as ((o: any) => Promise<string>) | undefined;
  const svc = stub ? { generateFarewell: stub } : await createLlmService().catch(() => null);
  let farewell = '今天聊得很高兴,先撤啦';
  if (svc) farewell = await svc.generateFarewell({ profile: session.targetProfile, mask: session.mask, history: session.rounds });
  const updated = await store.update(id, { status: 'cooled', farewellMessage: farewell });
  return NextResponse.json({ session: updated, farewell });
}
