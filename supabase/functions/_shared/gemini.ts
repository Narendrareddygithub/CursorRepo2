// Minimal task analyzer stub; replace with real Gemini API calls
export type TaskAnalysis = {
  toolNeeded: string | null;
  params: Record<string, unknown>;
  complete: boolean;
  finalText?: string;
};

export async function analyzeTask(description: string): Promise<TaskAnalysis> {
  const text = description.toLowerCase();
  if (text.includes('scrape') || text.includes('amazon')) {
    return { toolNeeded: 'web_scraper', params: {}, complete: false };
  }
  return { toolNeeded: null, params: {}, complete: true, finalText: 'Echo: ' + description };
}
