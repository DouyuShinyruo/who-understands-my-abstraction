import { NextResponse } from 'next/server';
import { LocalJsonSessionStore } from '@/lib/server/sessionStore/localJson';

const store = () => new LocalJsonSessionStore();

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await store().get(id);
  return s ? NextResponse.json(s) : NextResponse.json({ error: 'not found' }, { status: 404 });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const patch = await request.json().catch(() => ({}));
  try {
    const s = await store().update(id, patch);
    return NextResponse.json(s);
  } catch {
    return NextResponse.json({ error: 'not found' }, { status: 404 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await store().delete(id);
  return NextResponse.json({ ok: true });
}
