import { NextResponse } from 'next/server';
import { getPublicSettings, readSettings, writeSettings } from '@/lib/server/settings';

export async function GET() {
  return NextResponse.json(await getPublicSettings());
}

export async function POST(request: Request) {
  const patch = await request.json().catch(() => ({}));
  await writeSettings(patch);
  return NextResponse.json(await getPublicSettings());
}
