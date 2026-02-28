import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import sessionStore from '@/lib/session-store';
import { Session } from '@/types';

/**
 * POST /api/session — Create a new session
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const session: Session = {
      id: uuidv4(),
      config: {
        scenario: body.scenario || { id: 'vc-partner', name: 'VC Partner', label: 'VC Pitch', sub: '', icon: '💼', personality: '', tone: '' },
        difficulty: body.difficulty || 'neutral',
        goal: body.goal || '',
        targetPerson: body.targetPerson || '',
        linkedinBio: body.linkedinBio || '',
        linkContexts: body.linkContexts || [],
        notes: body.notes || '',
        cvText: body.cvText || '',
      },
      messages: [],
      createdAt: Date.now(),
      status: 'active',
    };

    sessionStore.create(session);

    return NextResponse.json({
      sessionId: session.id,
      status: 'created',
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create session' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/session — List all sessions
 */
export async function GET() {
  const sessions = sessionStore.list();
  return NextResponse.json({
    sessions: sessions.map(s => ({
      id: s.id,
      scenario: s.config.scenario.label,
      difficulty: s.config.difficulty,
      status: s.status,
      createdAt: s.createdAt,
      messageCount: s.messages.length,
    })),
  });
}
