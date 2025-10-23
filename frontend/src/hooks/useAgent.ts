import { useSandbox } from './useSandbox';

export function useAgent() {
  const { createSandbox, executeTask } = useSandbox();

  async function start(description: string) {
    // In a full implementation, reuse existing sandbox when possible
    await createSandbox();
    return await executeTask(description);
  }

  return { start };
}
