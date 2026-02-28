import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;

let genAI: GoogleGenerativeAI | null = null;

function getGenAI(): GoogleGenerativeAI {
  if (!genAI) {
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not set. Add it to .env.local');
    }
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
}

/**
 * Generate a response from Gemini given a system prompt and conversation history.
 */
export async function generateResponse(
  systemPrompt: string,
  conversationHistory: { role: 'user' | 'model'; parts: { text: string }[] }[],
  userMessage: string
): Promise<string> {
  const ai = getGenAI();
  const model = ai.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: systemPrompt,
    generationConfig: {
      maxOutputTokens: 300,
      temperature: 0.85,
      topP: 0.9,
    },
  });

  const chat = model.startChat({
    history: conversationHistory,
  });

  const result = await chat.sendMessage(userMessage);
  const response = result.response;
  return response.text();
}

/**
 * Run analysis on a full transcript, returning structured JSON.
 */
export async function analyseTranscript(analysisPrompt: string): Promise<string> {
  const ai = getGenAI();
  const model = ai.getGenerativeModel({
    model: 'gemini-2.5-pro',
    generationConfig: {
      maxOutputTokens: 2048,
      temperature: 0.3,
      topP: 0.8,
      responseMimeType: 'application/json',
    },
  });

  const result = await model.generateContent(analysisPrompt);
  const response = result.response;
  return response.text();
}
