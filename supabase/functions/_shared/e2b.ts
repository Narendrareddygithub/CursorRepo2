import { Sandbox } from './types.ts';

// Placeholder thin wrapper; real SDK should be used in deployment environment.
export async function createSandbox(_config: Record<string, unknown> = {}): Promise<Pick<Sandbox, 'e2b_sandbox_id' | 'status'>> {
  // Simulate sandbox creation
  return { e2b_sandbox_id: crypto.randomUUID(), status: 'running' } as const;
}
