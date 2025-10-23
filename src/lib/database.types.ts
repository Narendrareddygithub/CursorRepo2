export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      sandboxes: {
        Row: {
          id: string
          user_id: string
          e2b_sandbox_id: string
          status: 'creating' | 'running' | 'stopped' | 'terminated'
          created_at: string
          terminated_at: string | null
          config: Json
        }
        Insert: {
          id?: string
          user_id: string
          e2b_sandbox_id: string
          status?: 'creating' | 'running' | 'stopped' | 'terminated'
          created_at?: string
          terminated_at?: string | null
          config: Json
        }
        Update: {
          id?: string
          user_id?: string
          e2b_sandbox_id?: string
          status?: 'creating' | 'running' | 'stopped' | 'terminated'
          created_at?: string
          terminated_at?: string | null
          config?: Json
        }
      }
      tasks: {
        Row: {
          id: string
          sandbox_id: string
          user_id: string
          description: string
          status: 'pending' | 'running' | 'completed' | 'failed'
          result: Json | null
          created_at: string
          completed_at: string | null
          token_usage: number | null
        }
        Insert: {
          id?: string
          sandbox_id: string
          user_id: string
          description: string
          status?: 'pending' | 'running' | 'completed' | 'failed'
          result?: Json | null
          created_at?: string
          completed_at?: string | null
          token_usage?: number | null
        }
        Update: {
          id?: string
          sandbox_id?: string
          user_id?: string
          description?: string
          status?: 'pending' | 'running' | 'completed' | 'failed'
          result?: Json | null
          created_at?: string
          completed_at?: string | null
          token_usage?: number | null
        }
      }
      tools: {
        Row: {
          id: string
          user_id: string
          tool_name: string
          tool_description: string
          tool_code: string
          tool_spec: Json
          usage_count: number
          created_at: string
          updated_at: string
          version: number
        }
        Insert: {
          id?: string
          user_id: string
          tool_name: string
          tool_description: string
          tool_code: string
          tool_spec: Json
          usage_count?: number
          created_at?: string
          updated_at?: string
          version?: number
        }
        Update: {
          id?: string
          user_id?: string
          tool_name?: string
          tool_description?: string
          tool_code?: string
          tool_spec?: Json
          usage_count?: number
          created_at?: string
          updated_at?: string
          version?: number
        }
      }
      tool_versions: {
        Row: {
          id: string
          tool_id: string
          tool_code: string
          version: number
          created_at: string
        }
        Insert: {
          id?: string
          tool_id: string
          tool_code: string
          version: number
          created_at?: string
        }
        Update: {
          id?: string
          tool_id?: string
          tool_code?: string
          version?: number
          created_at?: string
        }
      }
      logs: {
        Row: {
          id: string
          sandbox_id: string
          task_id: string | null
          log_level: 'info' | 'warning' | 'error'
          message: string
          metadata: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          sandbox_id: string
          task_id?: string | null
          log_level: 'info' | 'warning' | 'error'
          message: string
          metadata?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          sandbox_id?: string
          task_id?: string | null
          log_level?: 'info' | 'warning' | 'error'
          message?: string
          metadata?: Json | null
          created_at?: string
        }
      }
      api_keys: {
        Row: {
          id: string
          user_id: string
          provider: string
          encrypted_key: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          provider: string
          encrypted_key: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          provider?: string
          encrypted_key?: string
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}