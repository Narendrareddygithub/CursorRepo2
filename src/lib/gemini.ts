// Minimal wrapper to hold API key; actual calls live in Edge Functions
export function getGeminiEnv() {
  const key = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  return { apiKey: key };
}
