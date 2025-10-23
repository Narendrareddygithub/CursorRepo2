import { create } from 'zustand'
import type { AuthState, SandboxState, AgentState } from './types'

// Auth Store
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ loading }),
}))

// Sandbox Store
export const useSandboxStore = create<SandboxState>((set) => ({
  activeSandbox: null,
  logs: [],
  setActiveSandbox: (sandbox) => set({ activeSandbox: sandbox }),
  addLog: (log) => set((state) => ({ logs: [...state.logs, log] })),
  clearLogs: () => set({ logs: [] }),
}))

// Agent Store
export const useAgentStore = create<AgentState>((set) => ({
  isRunning: false,
  currentTask: null,
  messages: [],
  setIsRunning: (isRunning) => set({ isRunning }),
  setCurrentTask: (task) => set({ currentTask: task }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  clearMessages: () => set({ messages: [] }),
}))
