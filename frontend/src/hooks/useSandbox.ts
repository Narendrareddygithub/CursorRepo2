export function useSandbox() {
  async function createSandbox(config: Record<string, unknown> = {}) {
    const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-sandbox`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify({ config }),
    });
    if (!res.ok) throw new Error(`createSandbox failed: ${res.status}`);
    return (await res.json()) as unknown;
  }

  async function executeTask(description: string, toolLibrary: unknown[] = []) {
    const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/execute-task`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify({ description, tool_library: toolLibrary }),
    });
    if (!res.ok) throw new Error(`executeTask failed: ${res.status}`);
    return (await res.json()) as unknown;
  }

  return { createSandbox, executeTask };
}
