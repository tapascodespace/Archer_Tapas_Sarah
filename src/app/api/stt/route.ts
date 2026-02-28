import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'ELEVENLABS_API_KEY not set' }, { status: 500 });
    }

    const formData = await req.formData();
    const audioFile = formData.get('audio') as File | null;
    if (!audioFile) {
      return NextResponse.json({ error: 'No audio file provided' }, { status: 400 });
    }

    // Forward to ElevenLabs Speech-to-Text API
    const elevenLabsForm = new FormData();
    elevenLabsForm.append('file', audioFile, 'recording.webm');
    elevenLabsForm.append('model_id', 'scribe_v1');
    elevenLabsForm.append('language_code', 'en');
    elevenLabsForm.append('tag_audio_events', 'false');

    const response = await fetch('https://api.elevenlabs.io/v1/speech-to-text', {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
      },
      body: elevenLabsForm,
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('ElevenLabs STT error:', response.status, errText);
      return NextResponse.json(
        { error: `ElevenLabs STT failed: ${response.status}` },
        { status: response.status }
      );
    }

    const result = await response.json();
    return NextResponse.json({ text: result.text || '' });
  } catch (err: any) {
    console.error('STT route error:', err);
    return NextResponse.json({ error: err.message || 'STT failed' }, { status: 500 });
  }
}
