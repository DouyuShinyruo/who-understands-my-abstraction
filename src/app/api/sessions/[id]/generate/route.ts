import { LocalJsonSessionStore } from '@/lib/server/sessionStore/localJson';
import { createLlmService } from '@/lib/server/llm/openaiCompatible';
import type { GenerateEvent } from '@/lib/server/llm';

export const runtime = 'nodejs';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { theirMessage } = await request.json().catch(() => ({}));
  const session = await new LocalJsonSessionStore().get(id);
  if (!session) return new Response('not found', { status: 404 });

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      const send = (obj: GenerateEvent) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- test-stub global (Task 9)
        const stub = (globalThis as any).__LLM_STUB__ as ((o: any) => AsyncIterable<GenerateEvent>) | undefined;
        const service = stub ? { generateReply: stub } : await createLlmService();
        for await (const ev of service.generateReply({
          profile: session.targetProfile, mask: session.mask,
          history: session.rounds, theirMessage, status: session.status,
        })) {
          send(ev);
        }
      } catch {
        send({ slot: 'L1', done: true });
        controller.enqueue(encoder.encode(`event: error\ndata: ${JSON.stringify({ message: '生成失败,请检查 API Key 设置' })}\n\n`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' },
  });
}
