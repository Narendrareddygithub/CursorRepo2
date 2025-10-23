import { geminiClient } from './gemini'
import { e2bClient } from './e2b'
import { supabase } from './supabase'
import type { 
  Task, 
  Tool, 
  Sandbox, 
  Log, 
  CreateToolRequest,
  AgentState 
} from './types'
import { generateId } from './utils'

export class MetaToolAgent {
  private userId: string
  private sandbox?: Sandbox
  private tools: Tool[] = []
  private currentTask?: Task
  private logs: Log[] = []
  private maxIterations = 100
  private iterationCount = 0

  constructor(userId: string) {
    this.userId = userId
  }

  async initialize(): Promise<void> {
    // Load user's tool library
    await this.loadToolLibrary()
    
    // Create or get existing sandbox
    await this.ensureSandbox()
  }

  private async loadToolLibrary(): Promise<void> {
    try {
      const { data, error } = await supabase
        .from('tools')
        .select('*')
        .eq('user_id', this.userId)
        .order('usage_count', { ascending: false })

      if (error) throw error
      this.tools = data || []
    } catch (error) {
      console.error('Failed to load tool library:', error)
      this.tools = []
    }
  }

  private async ensureSandbox(): Promise<void> {
    try {
      // Check for existing running sandbox
      const { data: existingSandbox } = await supabase
        .from('sandboxes')
        .select('*')
        .eq('user_id', this.userId)
        .eq('status', 'running')
        .single()

      if (existingSandbox) {
        this.sandbox = existingSandbox
        return
      }

      // Create new sandbox
      const sandboxConfig = {
        cpu: 2,
        memory: 4,
        timeout: 14400 // 4 hours
      }

      const e2bSandbox = await e2bClient.createSandbox(sandboxConfig)
      
      const { data: newSandbox, error } = await supabase
        .from('sandboxes')
        .insert({
          user_id: this.userId,
          e2b_sandbox_id: e2bSandbox.e2b_sandbox_id,
          status: 'running',
          config: sandboxConfig
        })
        .select()
        .single()

      if (error) throw error
      this.sandbox = newSandbox
    } catch (error) {
      console.error('Failed to create sandbox:', error)
      throw new Error(`Sandbox initialization failed: ${error}`)
    }
  }

  async executeTask(description: string): Promise<Task> {
    if (!this.sandbox) {
      throw new Error('Sandbox not initialized')
    }

    // Create task record
    const { data: task, error: taskError } = await supabase
      .from('tasks')
      .insert({
        sandbox_id: this.sandbox.id,
        user_id: this.userId,
        description,
        status: 'running'
      })
      .select()
      .single()

    if (taskError) throw taskError
    this.currentTask = task

    try {
      // Analyze task and determine required tools
      const analysis = await geminiClient.analyzeTask(description, this.tools)
      
      await this.log('info', `Task analysis: ${analysis.analysis}`)
      await this.log('info', `Required tools: ${analysis.requiredTools.join(', ')}`)

      // Create missing tools
      for (const toolName of analysis.requiredTools) {
        const existingTool = this.tools.find(t => t.tool_name === toolName)
        if (!existingTool) {
          await this.createToolForTask(toolName, description)
        }
      }

      // Execute task using ReAct pattern
      await this.executeReActLoop(description, analysis.plan)

      // Mark task as completed
      await this.updateTaskStatus('completed')
      
      return this.currentTask
    } catch (error) {
      console.error('Task execution failed:', error)
      await this.log('error', `Task failed: ${error}`)
      await this.updateTaskStatus('failed')
      throw error
    }
  }

  private async createToolForTask(toolName: string, taskDescription: string): Promise<void> {
    try {
      await this.log('info', `Creating tool: ${toolName}`)

      // Generate tool description and parameters based on task
      const toolDescription = await this.generateToolDescription(toolName, taskDescription)
      const inputParameters = await this.generateToolParameters(toolName, taskDescription)
      const implementationPlan = await this.generateImplementationPlan(toolName, taskDescription)

      const createToolRequest: CreateToolRequest = {
        tool_name: toolName,
        tool_description: toolDescription,
        input_parameters: inputParameters,
        implementation_plan: implementationPlan
      }

      const response = await geminiClient.createTool(createToolRequest)
      
      if (!response.success || !response.tool) {
        throw new Error(response.error || 'Failed to create tool')
      }

      // Save tool to database
      const { data: savedTool, error } = await supabase
        .from('tools')
        .insert({
          user_id: this.userId,
          tool_name: response.tool.tool_name,
          tool_description: response.tool.tool_description,
          tool_code: response.tool.tool_code,
          tool_spec: response.tool.tool_spec
        })
        .select()
        .single()

      if (error) throw error

      this.tools.push(savedTool)
      await this.log('info', `Tool created successfully: ${toolName}`)
    } catch (error) {
      console.error(`Failed to create tool ${toolName}:`, error)
      await this.log('error', `Failed to create tool ${toolName}: ${error}`)
    }
  }

  private async generateToolDescription(toolName: string, taskDescription: string): Promise<string> {
    const prompt = `
Based on the task "${taskDescription}", generate a clear description for a tool named "${toolName}".

The tool should be reusable and general-purpose, not specific to this single task.

Return only the description text, no additional formatting.
`

    const response = await geminiClient.generateContent(prompt)
    return response.trim()
  }

  private async generateToolParameters(toolName: string, taskDescription: string): Promise<Array<{name: string, type: string, description: string}>> {
    const prompt = `
Based on the task "${taskDescription}", generate input parameters for a tool named "${toolName}".

Return as JSON array:
[
  {"name": "param1", "type": "string", "description": "description"},
  {"name": "param2", "type": "number", "description": "description"}
]

Only return the JSON array, no other text.
`

    const response = await geminiClient.generateContent(prompt)
    
    try {
      const jsonMatch = response.match(/\[[\s\S]*\]/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      }
    } catch (error) {
      console.error('Failed to parse tool parameters:', error)
    }

    // Fallback parameters
    return [
      { name: 'input', type: 'string', description: 'Input data for the tool' }
    ]
  }

  private async generateImplementationPlan(toolName: string, taskDescription: string): Promise<string> {
    const prompt = `
Based on the task "${taskDescription}", create a step-by-step implementation plan for a tool named "${toolName}".

The tool should be implemented in Python and be reusable for similar tasks.

Return only the implementation plan, no additional formatting.
`

    const response = await geminiClient.generateContent(prompt)
    return response.trim()
  }

  private async executeReActLoop(taskDescription: string, plan: string[]): Promise<void> {
    let currentState = `Task: ${taskDescription}\nPlan: ${plan.join('\n')}`
    let stepIndex = 0

    while (stepIndex < plan.length && this.iterationCount < this.maxIterations) {
      try {
        await this.log('info', `Executing step ${stepIndex + 1}: ${plan[stepIndex]}`)

        const reasoning = await geminiClient.executeReasoningStep(
          currentState,
          this.tools,
          stepIndex > 0 ? { step: stepIndex - 1, result: 'completed' } : undefined
        )

        await this.log('info', `Reasoning: ${reasoning.reasoning}`)

        if (reasoning.toolToUse) {
          const tool = this.tools.find(t => t.tool_name === reasoning.toolToUse)
          if (tool) {
            const result = await this.executeTool(tool, reasoning.toolParams || {})
            await this.log('info', `Tool ${reasoning.toolToUse} executed: ${JSON.stringify(result)}`)
            currentState += `\nStep ${stepIndex + 1} result: ${JSON.stringify(result)}`
          } else {
            await this.log('error', `Tool not found: ${reasoning.toolToUse}`)
          }
        }

        stepIndex++
        this.iterationCount++
      } catch (error) {
        await this.log('error', `Step ${stepIndex + 1} failed: ${error}`)
        break
      }
    }

    if (this.iterationCount >= this.maxIterations) {
      await this.log('warning', 'Maximum iterations reached')
    }
  }

  private async executeTool(tool: Tool, params: any): Promise<any> {
    if (!this.sandbox) {
      throw new Error('Sandbox not available')
    }

    try {
      const result = await e2bClient.executeTool(
        this.sandbox.e2b_sandbox_id,
        tool.tool_code,
        tool.tool_name,
        params
      )

      if (result.success) {
        // Increment usage count
        await supabase.rpc('increment_tool_usage', { tool_id: tool.id })
        tool.usage_count++
      }

      return result
    } catch (error) {
      console.error(`Tool execution failed: ${tool.tool_name}`, error)
      return {
        success: false,
        result: null,
        error: `Tool execution failed: ${error}`
      }
    }
  }

  private async log(level: 'info' | 'warning' | 'error', message: string): Promise<void> {
    if (!this.sandbox) return

    const log: Omit<Log, 'id' | 'created_at'> = {
      sandbox_id: this.sandbox.id,
      task_id: this.currentTask?.id,
      log_level: level,
      message,
      metadata: null
    }

    try {
      const { data, error } = await supabase
        .from('logs')
        .insert(log)
        .select()
        .single()

      if (error) throw error
      this.logs.push(data)
    } catch (error) {
      console.error('Failed to save log:', error)
    }
  }

  private async updateTaskStatus(status: 'completed' | 'failed'): Promise<void> {
    if (!this.currentTask) return

    try {
      const { error } = await supabase
        .from('tasks')
        .update({
          status,
          completed_at: new Date().toISOString()
        })
        .eq('id', this.currentTask.id)

      if (error) throw error
      this.currentTask.status = status
    } catch (error) {
      console.error('Failed to update task status:', error)
    }
  }

  getState(): AgentState {
    return {
      currentTask: this.currentTask,
      isRunning: this.iterationCount > 0 && this.iterationCount < this.maxIterations,
      currentStep: `Step ${this.iterationCount + 1}`,
      progress: Math.min((this.iterationCount / this.maxIterations) * 100, 100),
      logs: this.logs,
      tools: this.tools,
      sandbox: this.sandbox
    }
  }

  async cleanup(): Promise<void> {
    if (this.sandbox) {
      try {
        await e2bClient.terminateSandbox(this.sandbox.e2b_sandbox_id)
        
        await supabase
          .from('sandboxes')
          .update({ 
            status: 'terminated',
            terminated_at: new Date().toISOString()
          })
          .eq('id', this.sandbox.id)
      } catch (error) {
        console.error('Failed to cleanup sandbox:', error)
      }
    }
  }
}

export const createAgent = (userId: string) => new MetaToolAgent(userId)