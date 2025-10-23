// Core types for AgentBox system

export interface ToolUse {
  toolUseId: string;
  name: string;
  input: Record<string, any>;
}

export interface ToolResult {
  toolUseId: string;
  status: 'success' | 'error';
  content: Array<{ text: string }>;
  error?: string;
}

export interface ToolSpec {
  name: string;
  description: string;
  input_schema: {
    type: 'object';
    properties: Record<string, {
      type: string;
      description: string;
    }>;
    required: string[];
  };
}

export interface Tool {
  id: string;
  user_id: string;
  tool_name: string;
  tool_description: string;
  tool_code: string;
  tool_spec: ToolSpec;
  usage_count: number;
  created_at: string;
  updated_at: string;
  version: number;
}

export interface Sandbox {
  id: string;
  user_id: string;
  e2b_sandbox_id: string;
  status: 'creating' | 'running' | 'stopped' | 'terminated';
  created_at: string;
  terminated_at?: string;
  config: {
    cpu: number;
    memory: number;
    timeout: number;
  };
}

export interface Task {
  id: string;
  sandbox_id: string;
  user_id: string;
  description: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  result?: any;
  created_at: string;
  completed_at?: string;
  token_usage?: number;
}

export interface Log {
  id: string;
  sandbox_id: string;
  task_id?: string;
  log_level: 'info' | 'warning' | 'error';
  message: string;
  metadata?: any;
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  created_at: string;
}

export interface AgentState {
  currentTask?: Task;
  isRunning: boolean;
  currentStep: string;
  progress: number;
  logs: Log[];
  tools: Tool[];
  sandbox?: Sandbox;
}

export interface CreateToolRequest {
  tool_name: string;
  tool_description: string;
  input_parameters: Array<{
    name: string;
    type: string;
    description: string;
  }>;
  implementation_plan: string;
}

export interface CreateToolResponse {
  success: boolean;
  tool?: Tool;
  error?: string;
}

export interface ExecuteTaskRequest {
  description: string;
  sandbox_id?: string;
}

export interface ExecuteTaskResponse {
  success: boolean;
  task?: Task;
  error?: string;
}