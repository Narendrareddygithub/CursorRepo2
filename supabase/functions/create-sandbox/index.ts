import { json } from '../_shared/response.ts';

export const runtime = 'edge';

Deno.serve(async () => {
  // TODO: integrate E2B SDK. For now, mock a sandbox record
  const sandbox = { id: crypto.randomUUID(), status: 'running' };
  return json(sandbox);
});
