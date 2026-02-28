import { NextRequest, NextResponse } from 'next/server';
import sessionStore from '@/lib/session-store';

/**
 * GET /api/session/[id] — Retrieve session details
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = sessionStore.get(params.id);

  if (!session) {
    return NextResponse.json(
      { error: 'Session not found' },
      { status: 404 }
    );
  }

  return NextResponse.json({ session });
}
