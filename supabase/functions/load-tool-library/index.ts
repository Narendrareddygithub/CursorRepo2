import { json } from '../_shared/response.ts';
import { getServiceClient } from '../_shared/supabase.ts';

export const runtime = 'edge';

Deno.serve(async () => {
  const supabase = getServiceClient();
  const { data, error } = await supabase.from('tools').select('*').order('usage_count', { ascending: false }).limit(50);
  if (error) return json({ error: error.message }, { status: 500 });
  return json(data ?? []);
});
