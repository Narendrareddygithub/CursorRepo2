// deno-lint-ignore-file no-explicit-any
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';

serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
  // In a real impl, read user from auth and fetch from DB
  return Response.json({ ok: true, tools: [] });
});
