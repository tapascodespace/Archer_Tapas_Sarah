import { NextRequest, NextResponse } from 'next/server';
import { analyseTranscript } from '@/lib/gemini';
import { buildAnalysisPrompt } from '@/lib/prompts';
import { SessionConfig, AnalysisResult } from '@/types';

/**
 * POST /api/analyse — Analyse a session transcript and return scoring.
 *
 * Body: { config: SessionConfig, transcript: string }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { config, transcript } = body as {
      config: SessionConfig;
      transcript: string;
    };

    if (!config || !transcript) {
      return NextResponse.json(
        { error: 'Missing config or transcript' },
        { status: 400 }
      );
    }

    // Build analysis prompt
    const analysisPrompt = buildAnalysisPrompt(config, transcript);

    // Get analysis from Gemini
    const rawResponse = await analyseTranscript(analysisPrompt);

    // Parse JSON from response (handle potential markdown code blocks)
    let jsonStr = rawResponse.trim();
    // Strip markdown code fences if present
    if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
    }

    let analysis: AnalysisResult;
    try {
      analysis = JSON.parse(jsonStr);
    } catch {
      // If parsing fails, attempt to extract JSON from the response
      const jsonMatch = rawResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse analysis JSON from Gemini response');
      }
    }

    // Validate and ensure required fields
    if (!analysis.overallReadiness) analysis.overallReadiness = 50;
    if (!analysis.scores) analysis.scores = [];
    if (!analysis.strengths) analysis.strengths = [];
    if (!analysis.weaknesses) analysis.weaknesses = [];
    if (!analysis.hedgingWords) analysis.hedgingWords = [];
    if (!analysis.rewriteExamples) analysis.rewriteExamples = [];

    return NextResponse.json({
      analysis,
      timestamp: Date.now(),
    });
  } catch (error: any) {
    console.error('Analysis API error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to analyse transcript' },
      { status: 500 }
    );
  }
}
