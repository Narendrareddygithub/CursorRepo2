export type UUID = string;

export type SandboxStatus = 'creating' | 'running' | 'stopped' | 'terminated';
export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed';

export type Tool = {
  id: UUID;
  user_id: UUID | null;
  tool_name: string;
  tool_description: string;
  tool_code: string;
  tool_spec: Record<string, unknown>;
  usage_count: number;
  created_at: string;
  updated_at: string;
  version: number;
};
