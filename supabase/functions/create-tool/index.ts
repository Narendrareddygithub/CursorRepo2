import { json } from '../_shared/response.ts';
import { getServiceClient } from '../_shared/supabase.ts';

export const runtime = 'edge';

type Body = {
  tool_name: string;
  tool_description: string;
  tool_code: string;
  test_input: Record<string, unknown>;
};

Deno.serve(async (req) => {
  const supabase = getServiceClient();
  const body = (await req.json()) as Body;

  if (!body.tool_name || !body.tool_code) {
    return json({ error: 'tool_name and tool_code required' }, { status: 400 });
  }

  // naive validation: ensure TOOL_SPEC and a function of same name exist
  if (!body.tool_code.includes('TOOL_SPEC') || !body.tool_code.includes(`def ${body.tool_name}`)) {
    return json({ error: 'tool_code must define TOOL_SPEC and function with tool_name' }, { status: 400 });
  }

  const insert = {
    tool_name: body.tool_name,
    tool_description: body.tool_description ?? '',
    tool_code: body.tool_code,
    tool_spec: {},
    usage_count: 0,
  };

  const { data, error } = await supabase.from('tools').insert(insert).select('*').single();
  if (error) return json({ error: error.message }, { status: 500 });

  return json({ tool: data });
});
