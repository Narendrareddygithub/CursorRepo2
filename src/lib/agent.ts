/**
 * Agent Orchestration with ReAct Pattern
 * This module implements the core agent loop that:
 * 1. Analyzes tasks
 * 2. Creates tools when needed
 * 3. Executes tools
 * 4. Iterates until task completion
 */

import { GeminiAgent, generateToolCode } from './gemini'
import { toolsApi, tasksApi, logsApi } from './supabase'
import type { Tool, ToolCreatorInput, Task } from './types'

const MAX_ITERATIONS = 100
const ITERATION_TIMEOUT_MS = 30000

export interface AgentExecutionContext {
  taskId: string
  sandboxId: string
  userId: string
  onLog: (message: string, level: 'info' | 'warning' | 'error' | 'success') => void
  onMessage: (message: string, role: 'agent' | 'system') => void
  onToolCreated: (toolName: string) => void
  onToolUsed: (toolName: string) => void
}

export class MetaToolAgent {
  private gemini: GeminiAgent
  private toolLibrary: Tool[] = []
  private context: AgentExecutionContext
  private iterations = 0

  constructor(context: AgentExecutionContext) {
    this.context = context
    this.gemini = new GeminiAgent([])
  }

  async initialize() {
    // Load user's tool library from database
    this.context.onLog('Loading tool library...', 'info')
    
    try {
      this.toolLibrary = await toolsApi.getToolLibrary(this.context.userId)
      this.context.onLog(
        `Tool library loaded: ${this.toolLibrary.length} tools available`,
        'success'
      )

      // Reinitialize Gemini with tool library
      const toolSpecs = this.toolLibrary.map((t) => t.tool_spec)
      this.gemini = new GeminiAgent(toolSpecs)
    } catch (error) {
      this.context.onLog('Error loading tool library: ' + error, 'error')
      this.toolLibrary = []
    }
  }

  async executeTask(taskDescription: string): Promise<{
    success: boolean
    message: string
    toolsCreated: string[]
    toolsUsed: string[]
  }> {
    const toolsCreated: string[] = []
    const toolsUsed: string[] = []

    try {
      // Update task status
      await tasksApi.updateTask(this.context.taskId, { status: 'running' })

      // Start agent reasoning
      this.context.onLog('Starting task execution...', 'info')
      this.context.onMessage(
        `Task: ${taskDescription}`,
        'system'
      )

      await this.gemini.startTask(taskDescription)

      // ReAct loop: Reason → Act → Observe
      while (this.iterations < MAX_ITERATIONS) {
        this.iterations++
        
        this.context.onLog(
          `Iteration ${this.iterations}/${MAX_ITERATIONS}`,
          'info'
        )

        // Get agent's next response
        const response = await this.gemini.processResponse(
          await this.gemini.continueChat('Continue with the next step.')
        )

        // Handle different response types
        if (response.type === 'text' && response.content) {
          // Agent is thinking/explaining
          this.context.onMessage(response.content, 'agent')
          
          // Check if agent indicates completion
          if (this.isTaskComplete(response.content)) {
            this.context.onLog('Task completed successfully!', 'success')
            break
          }
        } else if (response.type === 'function_call' && response.functionCall) {
          // Agent wants to create a tool
          const { name, args } = response.functionCall

          if (name === 'tool_creator') {
            this.context.onLog(`Creating new tool: ${args.tool_name}`, 'info')
            
            const toolResult = await this.createTool(args as ToolCreatorInput)
            
            if (toolResult.success) {
              toolsCreated.push(args.tool_name)
              this.context.onToolCreated(args.tool_name)
              
              // Send success back to agent
              await this.gemini.sendFunctionResult('tool_creator', {
                success: true,
                message: `Tool '${args.tool_name}' created successfully and added to library`,
                tool_spec: toolResult.tool_spec
              })
            } else {
              await this.gemini.sendFunctionResult('tool_creator', {
                success: false,
                error: toolResult.error
              })
            }
          }
        } else if (response.type === 'complete') {
          this.context.onLog('Agent has finished processing', 'success')
          break
        }

        // Safety check: prevent infinite loops
        if (this.iterations >= MAX_ITERATIONS) {
          this.context.onLog(
            'Maximum iterations reached. Task may be incomplete.',
            'warning'
          )
          break
        }

        // Small delay between iterations
        await new Promise((resolve) => setTimeout(resolve, 100))
      }

      // Mark task as completed
      await tasksApi.updateTask(this.context.taskId, {
        status: 'completed',
        completed_at: new Date().toISOString(),
        result: {
          success: true,
          message: 'Task completed',
          tools_created: toolsCreated,
          tools_used: toolsUsed
        }
      })

      return {
        success: true,
        message: 'Task completed successfully',
        toolsCreated,
        toolsUsed
      }
    } catch (error) {
      this.context.onLog(`Error: ${error}`, 'error')

      await tasksApi.updateTask(this.context.taskId, {
        status: 'failed',
        completed_at: new Date().toISOString(),
        result: {
          success: false,
          message: `Error: ${error}`,
          tools_created: toolsCreated,
          tools_used: toolsUsed,
          error: String(error)
        }
      })

      return {
        success: false,
        message: `Error: ${error}`,
        toolsCreated,
        toolsUsed
      }
    }
  }

  private async createTool(input: ToolCreatorInput): Promise<{
    success: boolean
    tool_spec?: any
    error?: string
  }> {
    try {
      // Check if tool already exists
      const existing = this.toolLibrary.find(
        (t) => t.tool_name === input.tool_name
      )
      
      if (existing) {
        this.context.onLog(
          `Tool '${input.tool_name}' already exists in library`,
          'warning'
        )
        return {
          success: true,
          tool_spec: existing.tool_spec
        }
      }

      // Generate Python code for the tool
      const toolCode = generateToolCode(input)

      // Build tool spec
      const properties: Record<string, any> = {}
      const required: string[] = []
      
      input.input_parameters.forEach((param) => {
        properties[param.name] = {
          type: param.type,
          description: param.description
        }
        if (param.required !== false) {
          required.push(param.name)
        }
      })

      const toolSpec = {
        name: input.tool_name,
        description: input.tool_description,
        input_schema: {
          type: 'object',
          properties,
          required
        }
      }

      // Save to database
      const newTool = await toolsApi.createTool({
        user_id: this.context.userId,
        tool_name: input.tool_name,
        tool_description: input.tool_description,
        tool_code: toolCode,
        tool_spec: toolSpec
      })

      // Add to local library
      this.toolLibrary.push(newTool)

      this.context.onLog(
        `Tool '${input.tool_name}' created and saved to library`,
        'success'
      )

      return {
        success: true,
        tool_spec: toolSpec
      }
    } catch (error) {
      this.context.onLog(`Failed to create tool: ${error}`, 'error')
      return {
        success: false,
        error: String(error)
      }
    }
  }

  private isTaskComplete(agentMessage: string): boolean {
    const completionPhrases = [
      'task complete',
      'task is complete',
      'successfully completed',
      'finished the task',
      'task done',
      'all done',
      'completed successfully'
    ]

    const lowerMessage = agentMessage.toLowerCase()
    return completionPhrases.some((phrase) => lowerMessage.includes(phrase))
  }

  async stop() {
    this.context.onLog('Stopping agent execution...', 'info')
    // Cleanup if needed
  }
}

// Factory function to create and run agent
export async function runAgent(
  taskDescription: string,
  context: AgentExecutionContext
): Promise<{
  success: boolean
  message: string
  toolsCreated: string[]
  toolsUsed: string[]
}> {
  const agent = new MetaToolAgent(context)
  await agent.initialize()
  return await agent.executeTask(taskDescription)
}
