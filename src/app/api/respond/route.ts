import { NextRequest, NextResponse } from 'next/server';
import { generateResponse } from '@/lib/gemini';
import { buildSystemPrompt } from '@/lib/prompts';
import { SessionConfig } from '@/types';

/**
 * POST /api/respond — Generate an AI response given user input.
 *
 * Body: { config: SessionConfig, history: {role, text}[], userMessage: string }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { config, history, userMessage } = body as {
      config: SessionConfig;
      history: { role: string; text: string }[];
      userMessage: string;
    };

    if (!config || !userMessage) {
      return NextResponse.json(
        { error: 'Missing config or userMessage' },
        { status: 400 }
      );
    }

    // Build system prompt
    const systemPrompt = buildSystemPrompt(config);

    // Convert history to Gemini format
    // Gemini requires the first message to be from the user. Drop any leading model messages.
    const normalizedHistory = (history || [])
      .map(h => ({ role: h.role === 'user' ? 'user' as const : 'model' as const, text: h.text }))
      .reduce<{ role: 'user' | 'model'; text: string }[]>((acc, item) => {
        if (acc.length === 0 && item.role === 'model') {
          // Skip leading model messages to satisfy role ordering
          return acc;
        }
        acc.push(item);
        return acc;
      }, []);

    const geminiHistory = normalizedHistory.map(h => ({
      role: h.role,
      parts: [{ text: h.text }],
    }));

    // Generate response
    const responseText = await generateResponse(systemPrompt, geminiHistory, userMessage);

    return NextResponse.json({
      response: responseText,
      timestamp: Date.now(),
    });
  } catch (error: any) {
    console.error('Respond API error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate response' },
      { status: 500 }
    );
  }
}
