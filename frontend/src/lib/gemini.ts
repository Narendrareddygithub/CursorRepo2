export type GeminiModel = 'gemini-2.0-flash-exp' | 'gemini-1.5-flash';

export const DEFAULT_MODEL: GeminiModel = 'gemini-2.0-flash-exp';

export function getGeminiApiKey(): string {
  const key = import.meta.env.VITE_GEMINI_API_KEY as string;
  if (!key) throw new Error('Missing VITE_GEMINI_API_KEY');
  return key;
}
