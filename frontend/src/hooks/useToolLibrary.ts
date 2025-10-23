import type { Tool } from '@/lib/types';

export function useToolLibrary() {
  async function loadTools(): Promise<Tool[]> {
    const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/load-tool-library`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify({}),
    });
    if (!res.ok) throw new Error(`loadTools failed: ${res.status}`);
    const data = await res.json();
    return (data.tools ?? []) as Tool[];
  }

  return { loadTools };
}
