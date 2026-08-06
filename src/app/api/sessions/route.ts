import { NextResponse } from 'next/server';
import { LocalJsonSessionStore } from '@/lib/server/sessionStore/localJson';
import { ensureDataDir } from '@/lib/server/ensureDataDir';

async function store() {
  await ensureDataDir();
  return new LocalJsonSessionStore();
}

export async function GET() {
  const s = await store();
  return NextResponse.json(await s.list());
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const s = await store();
  const session = await s.create({ name: body.name ?? '新会话', targetProfile: body.targetProfile, mask: body.mask });
  return NextResponse.json(session);
}
