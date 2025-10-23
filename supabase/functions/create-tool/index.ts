// deno-lint-ignore-file no-explicit-any
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';

function validatePython(code: string): { ok: boolean; error?: string } {
  // Minimal validation: required markers
  if (!code.includes('TOOL_SPEC')) return { ok: false, error: 'Missing TOOL_SPEC' };
  if (!code.includes('def ')) return { ok: false, error: 'Missing function definition' };
  return { ok: true };
}

serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
  const body = await req.json();
  const { tool_name, tool_description, tool_code, tool_spec } = body ?? {};
  if (!tool_name || !tool_description || !tool_code || !tool_spec) {
    return Response.json({ ok: false, error: 'Missing fields' }, { status: 400 });
  }
  const validation = validatePython(tool_code);
  if (!validation.ok) {
    return Response.json({ ok: false, error: validation.error }, { status: 400 });
  }
  // TODO: persist to DB (requires service role or RLS policy)
  return Response.json({ ok: true, tool: { tool_name, tool_description, tool_spec } });
});
