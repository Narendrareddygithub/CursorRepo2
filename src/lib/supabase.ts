import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Please check your .env file.'
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
})

// Helper functions for database operations

export const toolsApi = {
  async getToolLibrary(userId: string) {
    const { data, error } = await supabase
      .from('tools')
      .select('*')
      .eq('user_id', userId)
      .order('usage_count', { ascending: false })
    
    if (error) throw error
    return data
  },

  async createTool(tool: {
    user_id: string
    tool_name: string
    tool_description: string
    tool_code: string
    tool_spec: any
  }) {
    const { data, error } = await supabase
      .from('tools')
      .insert(tool)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async updateTool(toolId: string, updates: Partial<{
    tool_code: string
    tool_description: string
    tool_spec: any
  }>) {
    const { data, error } = await supabase
      .from('tools')
      .update(updates)
      .eq('id', toolId)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async incrementUsage(toolId: string) {
    const { error } = await supabase.rpc('increment_tool_usage', {
      tool_id: toolId
    })
    
    if (error) throw error
  },

  async searchTools(userId: string, query: string) {
    const { data, error } = await supabase
      .from('tools')
      .select('*')
      .eq('user_id', userId)
      .or(`tool_name.ilike.%${query}%,tool_description.ilike.%${query}%`)
    
    if (error) throw error
    return data
  },

  async deleteTool(toolId: string) {
    const { error } = await supabase
      .from('tools')
      .delete()
      .eq('id', toolId)
    
    if (error) throw error
  }
}

export const tasksApi = {
  async createTask(task: {
    sandbox_id: string
    user_id: string
    description: string
  }) {
    const { data, error } = await supabase
      .from('tasks')
      .insert({ ...task, status: 'pending' })
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async updateTask(taskId: string, updates: Partial<{
    status: string
    result: any
    completed_at: string
    token_usage: number
  }>) {
    const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', taskId)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async getTaskHistory(userId: string, limit = 50) {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)
    
    if (error) throw error
    return data
  }
}

export const sandboxesApi = {
  async createSandbox(sandbox: {
    user_id: string
    config: any
  }) {
    const { data, error } = await supabase
      .from('sandboxes')
      .insert({ ...sandbox, status: 'creating' })
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async updateSandbox(sandboxId: string, updates: Partial<{
    status: string
    e2b_sandbox_id: string
    terminated_at: string
  }>) {
    const { data, error } = await supabase
      .from('sandboxes')
      .update(updates)
      .eq('id', sandboxId)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async getSandbox(sandboxId: string) {
    const { data, error } = await supabase
      .from('sandboxes')
      .select('*')
      .eq('id', sandboxId)
      .single()
    
    if (error) throw error
    return data
  },

  async getActiveSandboxes(userId: string) {
    const { data, error } = await supabase
      .from('sandboxes')
      .select('*')
      .eq('user_id', userId)
      .in('status', ['creating', 'running'])
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data
  }
}

export const logsApi = {
  async createLog(log: {
    sandbox_id: string
    task_id?: string
    log_level: string
    message: string
    metadata?: any
  }) {
    const { error } = await supabase
      .from('logs')
      .insert(log)
    
    if (error) throw error
  },

  async getLogs(sandboxId: string, limit = 500) {
    const { data, error } = await supabase
      .from('logs')
      .select('*')
      .eq('sandbox_id', sandboxId)
      .order('created_at', { ascending: false })
      .limit(limit)
    
    if (error) throw error
    return data?.reverse() || []
  },

  subscribeToLogs(sandboxId: string, callback: (log: any) => void) {
    return supabase
      .channel(`logs:${sandboxId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'logs',
          filter: `sandbox_id=eq.${sandboxId}`
        },
        (payload) => {
          callback(payload.new)
        }
      )
      .subscribe()
  }
}
