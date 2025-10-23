import { json } from '../_shared/response.ts';
import { getServiceClient } from '../_shared/supabase.ts';
import { analyzeTask } from '../_shared/gemini.ts';
import { buildWebScraperTemplate } from '../_shared/tool_template.ts';

export const runtime = 'edge';

type Body = { sandboxId: string; description: string };

Deno.serve(async (req) => {
  const body = (await req.json()) as Body;
  const supabase = getServiceClient();

  // analyze task (stubbed)
  const analysis = await analyzeTask(body.description);

  // if tool needed and not in DB, create it (stub logic)
  if (analysis.toolNeeded) {
    const { data: existing, error: selErr } = await supabase
      .from('tools')
      .select('id')
      .eq('tool_name', analysis.toolNeeded)
      .maybeSingle();
    if (selErr) return json({ error: selErr.message }, { status: 500 });

    if (!existing) {
      const code = buildWebScraperTemplate();
      const { error: insErr } = await supabase.from('tools').insert({
        tool_name: 'web_scraper',
        tool_description: 'Scrapes websites with requests + BeautifulSoup',
        tool_code: code,
        tool_spec: {},
        usage_count: 0,
      });
      if (insErr) return json({ error: insErr.message }, { status: 500 });
    }
  }

  // mock execution result
  const stdout = `Planning...\nTool needed: ${analysis.toolNeeded ?? 'none'}\nExecuting...\nDone.`;
  return json({ stdout });
});
