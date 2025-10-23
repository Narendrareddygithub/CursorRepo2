export type UUID = string;

export type SandboxStatus = 'creating' | 'running' | 'stopped' | 'terminated';
export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed';

export type ToolSpec = {
  name: string;
  description: string;
  input_schema: Record<string, unknown>;
};

export type ToolResult = {
  toolUseId: string;
  status: 'success' | 'error';
  content: Array<{ text?: string; json?: unknown }>;
};

export type Tool = {
  id: UUID;
  user_id: UUID;
  tool_name: string;
  tool_description: string;
  tool_code: string; // Python source
  tool_spec: ToolSpec;
  usage_count: number;
  created_at: string;
  updated_at: string;
  version: number;
};

export type Sandbox = {
  id: UUID;
  user_id: UUID | null;
  e2b_sandbox_id: string | null;
  status: SandboxStatus;
  created_at: string;
  terminated_at: string | null;
  config: Record<string, unknown>;
};

export type Task = {
  id: UUID;
  sandbox_id: UUID;
  user_id: UUID | null;
  description: string;
  status: TaskStatus;
  result: unknown;
  created_at: string;
  completed_at: string | null;
  token_usage: number | null;
};
