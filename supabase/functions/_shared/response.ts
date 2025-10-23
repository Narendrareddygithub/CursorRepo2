export function json(data: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(data), {
    headers: { 'content-type': 'application/json; charset=utf-8', ...(init.headers || {}) },
    status: init.status || 200,
  });
}

export async function readJson<T>(): Promise<T> {
  const text = await new Response(await Deno.stdin.read(new Uint8Array(0))).text();
  return JSON.parse(text || '{}') as T;
}
