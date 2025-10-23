import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import type { AgentState, Task, Tool, Sandbox, Log, User } from './types'

interface AgentBoxState {
  // User state
  user: User | null
  isAuthenticated: boolean
  
  // Agent state
  agentState: AgentState | null
  isInitialized: boolean
  
  // UI state
  currentView: 'landing' | 'sandbox' | 'tools' | 'dashboard' | 'settings'
  sidebarOpen: boolean
  
  // Task state
  tasks: Task[]
  currentTask: Task | null
  isTaskRunning: boolean
  
  // Tool state
  tools: Tool[]
  selectedTool: Tool | null
  
  // Sandbox state
  sandbox: Sandbox | null
  sandboxLogs: Log[]
  
  // Actions
  setUser: (user: User | null) => void
  setAuthenticated: (authenticated: boolean) => void
  setAgentState: (state: AgentState | null) => void
  setInitialized: (initialized: boolean) => void
  setCurrentView: (view: AgentBoxState['currentView']) => void
  setSidebarOpen: (open: boolean) => void
  setTasks: (tasks: Task[]) => void
  addTask: (task: Task) => void
  updateTask: (taskId: string, updates: Partial<Task>) => void
  setCurrentTask: (task: Task | null) => void
  setTaskRunning: (running: boolean) => void
  setTools: (tools: Tool[]) => void
  addTool: (tool: Tool) => void
  updateTool: (toolId: string, updates: Partial<Tool>) => void
  setSelectedTool: (tool: Tool | null) => void
  setSandbox: (sandbox: Sandbox | null) => void
  addSandboxLog: (log: Log) => void
  setSandboxLogs: (logs: Log[]) => void
  clearSandboxLogs: () => void
  
  // Computed getters
  getRecentTasks: () => Task[]
  getMostUsedTools: () => Tool[]
  getTaskById: (id: string) => Task | undefined
  getToolById: (id: string) => Tool | undefined
}

export const useAgentBoxStore = create<AgentBoxState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    user: null,
    isAuthenticated: false,
    agentState: null,
    isInitialized: false,
    currentView: 'landing',
    sidebarOpen: false,
    tasks: [],
    currentTask: null,
    isTaskRunning: false,
    tools: [],
    selectedTool: null,
    sandbox: null,
    sandboxLogs: [],

    // Actions
    setUser: (user) => set({ user }),
    setAuthenticated: (authenticated) => set({ isAuthenticated: authenticated }),
    setAgentState: (agentState) => set({ agentState }),
    setInitialized: (initialized) => set({ isInitialized: initialized }),
    setCurrentView: (currentView) => set({ currentView }),
    setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
    
    setTasks: (tasks) => set({ tasks }),
    addTask: (task) => set((state) => ({ 
      tasks: [task, ...state.tasks] 
    })),
    updateTask: (taskId, updates) => set((state) => ({
      tasks: state.tasks.map(task => 
        task.id === taskId ? { ...task, ...updates } : task
      ),
      currentTask: state.currentTask?.id === taskId 
        ? { ...state.currentTask, ...updates } 
        : state.currentTask
    })),
    setCurrentTask: (currentTask) => set({ currentTask }),
    setTaskRunning: (isTaskRunning) => set({ isTaskRunning }),
    
    setTools: (tools) => set({ tools }),
    addTool: (tool) => set((state) => ({ 
      tools: [tool, ...state.tools] 
    })),
    updateTool: (toolId, updates) => set((state) => ({
      tools: state.tools.map(tool => 
        tool.id === toolId ? { ...tool, ...updates } : tool
      )
    })),
    setSelectedTool: (selectedTool) => set({ selectedTool }),
    
    setSandbox: (sandbox) => set({ sandbox }),
    addSandboxLog: (log) => set((state) => ({ 
      sandboxLogs: [...state.sandboxLogs, log] 
    })),
    setSandboxLogs: (sandboxLogs) => set({ sandboxLogs }),
    clearSandboxLogs: () => set({ sandboxLogs: [] }),

    // Computed getters
    getRecentTasks: () => {
      const { tasks } = get()
      return tasks
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 10)
    },
    
    getMostUsedTools: () => {
      const { tools } = get()
      return tools
        .sort((a, b) => b.usage_count - a.usage_count)
        .slice(0, 10)
    },
    
    getTaskById: (id) => {
      const { tasks } = get()
      return tasks.find(task => task.id === id)
    },
    
    getToolById: (id) => {
      const { tools } = get()
      return tools.find(tool => tool.id === id)
    }
  }))
)

// Selectors for common use cases
export const useUser = () => useAgentBoxStore(state => state.user)
export const useIsAuthenticated = () => useAgentBoxStore(state => state.isAuthenticated)
export const useCurrentView = () => useAgentBoxStore(state => state.currentView)
export const useTasks = () => useAgentBoxStore(state => state.tasks)
export const useTools = () => useAgentBoxStore(state => state.tools)
export const useSandbox = () => useAgentBoxStore(state => state.sandbox)
export const useSandboxLogs = () => useAgentBoxStore(state => state.sandboxLogs)
export const useIsTaskRunning = () => useAgentBoxStore(state => state.isTaskRunning)
export const useCurrentTask = () => useAgentBoxStore(state => state.currentTask)