// Core TypeScript types for AgentBox

export interface User {
  id: string
  email: string
  created_at: string
}

export interface Sandbox {
  id: string
  user_id: string
  e2b_sandbox_id: string | null
  status: 'creating' | 'running' | 'stopped' | 'terminated'
  created_at: string
  terminated_at: string | null
  config: SandboxConfig
}

export interface SandboxConfig {
  memory_mb: number
  timeout_minutes: number
  internet_enabled: boolean
  packages?: string[]
}

export interface Task {
  id: string
  sandbox_id: string
  user_id: string
  description: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  result: TaskResult | null
  created_at: string
  completed_at: string | null
  token_usage: number
}

export interface TaskResult {
  success: boolean
  message: string
  outputs?: string[]
  tools_created?: string[]
  tools_used?: string[]
  error?: string
}

export interface Tool {
  id: string
  user_id: string
  tool_name: string
  tool_description: string
  tool_code: string
  tool_spec: ToolSpec
  usage_count: number
  created_at: string
  updated_at: string
  version: number
}

export interface ToolSpec {
  name: string
  description: string
  input_schema: {
    type: 'object'
    properties: Record<string, PropertySchema>
    required: string[]
  }
}

export interface PropertySchema {
  type: string
  description: string
  enum?: string[]
  items?: PropertySchema
}

export interface ToolVersion {
  id: string
  tool_id: string
  tool_code: string
  version: number
  created_at: string
}

export interface Log {
  id: string
  sandbox_id: string
  task_id: string | null
  log_level: 'info' | 'warning' | 'error' | 'success'
  message: string
  metadata: Record<string, any>
  created_at: string
}

// Agent-specific types
export interface AgentMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: string
}

export interface ToolUse {
  toolUseId: string
  name: string
  input: Record<string, any>
}

export interface ToolResult {
  toolUseId: string
  status: 'success' | 'error'
  content: Array<{ text: string }>
}

// Meta-tooling types
export interface ToolCreatorInput {
  tool_name: string
  tool_description: string
  input_parameters: Array<{
    name: string
    type: string
    description: string
    required?: boolean
  }>
  implementation_plan: string
}

export interface ToolCreatorResult {
  success: boolean
  tool_name: string
  tool_code: string
  tool_spec: ToolSpec
  error?: string
}

// Gemini API types
export interface GeminiMessage {
  role: 'user' | 'model'
  parts: Array<{ text: string } | { functionCall: any } | { functionResponse: any }>
}

export interface GeminiFunctionCall {
  name: string
  args: Record<string, any>
}

// E2B Sandbox types
export interface E2BSandbox {
  sandboxId: string
  status: 'running' | 'stopped'
  execute: (command: string) => Promise<E2BExecResult>
  filesystem: {
    write: (path: string, content: string) => Promise<void>
    read: (path: string) => Promise<string>
    list: (path: string) => Promise<string[]>
  }
  close: () => Promise<void>
}

export interface E2BExecResult {
  stdout: string
  stderr: string
  exit_code: number
}

// Store types
export interface AuthState {
  user: User | null
  loading: boolean
  setUser: (user: User | null) => void
  setLoading: (loading: boolean) => void
}

export interface SandboxState {
  activeSandbox: Sandbox | null
  logs: Log[]
  setActiveSandbox: (sandbox: Sandbox | null) => void
  addLog: (log: Log) => void
  clearLogs: () => void
}

export interface AgentState {
  isRunning: boolean
  currentTask: Task | null
  messages: AgentMessage[]
  setIsRunning: (isRunning: boolean) => void
  setCurrentTask: (task: Task | null) => void
  addMessage: (message: AgentMessage) => void
  clearMessages: () => void
}
