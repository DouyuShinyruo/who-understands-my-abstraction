import { NextResponse } from 'next/server';
import { LocalJsonSessionStore } from '@/lib/server/sessionStore/localJson';
import { randomUUID } from 'node:crypto';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const store = new LocalJsonSessionStore();
  const round = {
    id: body.id ?? randomUUID(),
    theirMessage: String(body.theirMessage ?? ''),
    myReply: String(body.myReply ?? ''),
    chosenLevel: body.chosenLevel ?? 'custom',
    generated: body.generated ?? { l1: '', l2: '', l3: '' },
    timestamp: body.timestamp ?? new Date().toISOString(),
  };
  try {
    const updated = await store.appendRound(id, round);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'not found' }, { status: 404 });
  }
}
