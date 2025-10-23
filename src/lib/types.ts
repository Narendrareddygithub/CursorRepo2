export type UUID = string;

export type SandboxStatus = 'creating' | 'running' | 'stopped' | 'terminated';
export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface Sandbox {
  id: UUID;
  user_id: UUID | null;
  e2b_sandbox_id: string | null;
  status: SandboxStatus;
  created_at: string;
  terminated_at: string | null;
  config: Record<string, unknown> | null;
}

export interface Task {
  id: UUID;
  sandbox_id: UUID;
  user_id: UUID | null;
  description: string;
  status: TaskStatus;
  result: Record<string, unknown> | null;
  created_at: string;
  completed_at: string | null;
  token_usage: number | null;
}

export interface ToolSpec {
  name: string;
  description: string;
  input_schema: Record<string, unknown>;
}

export interface Tool {
  id: UUID;
  user_id: UUID | null;
  tool_name: string;
  tool_description: string;
  tool_code: string;
  tool_spec: ToolSpec;
  usage_count: number;
  created_at: string;
  updated_at: string;
  version: number;
}

export interface LogEntry {
  id: UUID;
  sandbox_id: UUID;
  task_id: UUID | null;
  log_level: 'info' | 'warning' | 'error';
  message: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface ApiKey {
  id: UUID;
  user_id: UUID;
  provider: 'gemini' | 'e2b';
  encrypted_key: string;
  created_at: string;
}

export type ToolUse = {
  toolUseId: string;
  input: Record<string, unknown>;
};

export type ToolResult = {
  toolUseId: string;
  status: 'success' | 'error';
  content: Array<{ text: string }>;
};
