import { NextResponse } from 'next/server';
import { LocalJsonSessionStore } from '@/lib/server/sessionStore/localJson';

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = new LocalJsonSessionStore();
  const session = await store.get(id);
  if (!session) return NextResponse.json({ error: 'not found' }, { status: 404 });
  const updated = await store.update(id, { status: 'active' });
  return NextResponse.json(updated);
}
