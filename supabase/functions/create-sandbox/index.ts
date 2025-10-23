// deno-lint-ignore-file no-explicit-any
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createSandbox } from '../_shared/e2b.ts';

serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
  const payload = await req.json().catch(() => ({}));
  const config = payload?.config ?? {};
  try {
    const sandbox = await createSandbox(config);
    return Response.json({ ok: true, sandbox });
  } catch (e) {
    return Response.json({ ok: false, error: String(e) }, { status: 500 });
  }
});
