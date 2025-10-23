import { GoogleGenerativeAI } from '@google/generative-ai';

export function getGemini() {
  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey) throw new Error('Missing GEMINI_API_KEY');
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI;
}
