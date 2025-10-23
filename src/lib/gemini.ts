import { GoogleGenerativeAI, FunctionDeclaration, Tool } from '@google/generative-ai'
import type { CreateToolRequest, CreateToolResponse } from './types'
import { TOOL_TEMPLATE, META_TOOLING_SYSTEM_PROMPT, GEMINI_FUNCTION_DEFINITIONS } from './constants'

const apiKey = import.meta.env.VITE_GEMINI_API_KEY

if (!apiKey) {
  throw new Error('Missing VITE_GEMINI_API_KEY environment variable')
}

const genAI = new GoogleGenerativeAI(apiKey)

// Use Gemini 2.0 Flash if available, fallback to 1.5 Flash
const model = genAI.getGenerativeModel({ 
  model: 'gemini-2.0-flash-exp',
  generationConfig: {
    temperature: 0.1,
    topP: 0.8,
    topK: 40,
    maxOutputTokens: 8192,
  }
})

export class GeminiClient {
  private model = model

  async generateContent(prompt: string, tools?: Tool[]): Promise<string> {
    try {
      const result = await this.model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        tools: tools ? [{ functionDeclarations: tools }] : undefined,
        systemInstruction: META_TOOLING_SYSTEM_PROMPT
      })

      const response = await result.response
      return response.text()
    } catch (error) {
      console.error('Gemini API error:', error)
      throw new Error(`Failed to generate content: ${error}`)
    }
  }

  async generateContentWithFunctionCalling(
    prompt: string, 
    availableTools: any[] = []
  ): Promise<{
    text: string
    functionCalls?: Array<{
      name: string
      args: any
    }>
  }> {
    try {
      const tools: Tool[] = [
        {
          functionDeclarations: [GEMINI_FUNCTION_DEFINITIONS.tool_creator]
        }
      ]

      const result = await this.model.generateContent({
        contents: [{ 
          role: 'user', 
          parts: [{ 
            text: `${prompt}\n\nAvailable tools: ${JSON.stringify(availableTools.map(t => t.tool_name))}` 
          }] 
        }],
        tools,
        systemInstruction: META_TOOLING_SYSTEM_PROMPT
      })

      const response = await result.response
      const text = response.text()

      // Check for function calls
      const functionCalls = response.functionCalls?.map(fc => ({
        name: fc.name,
        args: fc.args
      }))

      return { text, functionCalls }
    } catch (error) {
      console.error('Gemini function calling error:', error)
      throw new Error(`Failed to generate content with function calling: ${error}`)
    }
  }

  async createTool(request: CreateToolRequest): Promise<CreateToolResponse> {
    try {
      // Generate tool code using Gemini
      const prompt = `
Create a Python tool with the following specifications:

Tool Name: ${request.tool_name}
Description: ${request.tool_description}
Input Parameters: ${JSON.stringify(request.input_parameters, null, 2)}
Implementation Plan: ${request.implementation_plan}

Generate the complete Python code following the tool template structure.
Include proper error handling and input validation.
Make the tool reusable and well-documented.
`

      const response = await this.generateContent(prompt)
      
      // Extract tool code from response (assuming it's wrapped in code blocks)
      const codeMatch = response.match(/```python\n([\s\S]*?)\n```/)
      const toolCode = codeMatch ? codeMatch[1] : response

      // Generate tool spec
      const inputSchema = request.input_parameters.reduce((acc, param) => {
        acc[param.name] = {
          type: param.type,
          description: param.description
        }
        return acc
      }, {} as Record<string, any>)

      const toolSpec = {
        name: request.tool_name,
        description: request.tool_description,
        input_schema: {
          type: 'object',
          properties: inputSchema,
          required: request.input_parameters.map(p => p.name)
        }
      }

      return {
        success: true,
        tool: {
          id: '', // Will be set by the caller
          user_id: '', // Will be set by the caller
          tool_name: request.tool_name,
          tool_description: request.tool_description,
          tool_code: toolCode,
          tool_spec: toolSpec,
          usage_count: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          version: 1
        }
      }
    } catch (error) {
      console.error('Tool creation error:', error)
      return {
        success: false,
        error: `Failed to create tool: ${error}`
      }
    }
  }

  async analyzeTask(
    taskDescription: string, 
    availableTools: any[]
  ): Promise<{
    analysis: string
    requiredTools: string[]
    plan: string[]
  }> {
    const prompt = `
Analyze this task and determine what tools are needed:

Task: ${taskDescription}

Available tools: ${availableTools.map(t => `${t.tool_name}: ${t.tool_description}`).join('\n')}

Provide:
1. Analysis of what the task requires
2. List of tools needed (check if they exist in available tools)
3. Step-by-step execution plan

Format your response as JSON:
{
  "analysis": "string",
  "requiredTools": ["tool1", "tool2"],
  "plan": ["step1", "step2", "step3"]
}
`

    try {
      const response = await this.generateContent(prompt)
      
      // Try to parse JSON response
      const jsonMatch = response.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      }

      // Fallback to text parsing
      return {
        analysis: response,
        requiredTools: [],
        plan: [response]
      }
    } catch (error) {
      console.error('Task analysis error:', error)
      return {
        analysis: `Error analyzing task: ${error}`,
        requiredTools: [],
        plan: [`Error: ${error}`]
      }
    }
  }

  async executeReasoningStep(
    currentState: string,
    availableTools: any[],
    lastResult?: any
  ): Promise<{
    reasoning: string
    nextAction: string
    toolToUse?: string
    toolParams?: any
  }> {
    const prompt = `
Current state: ${currentState}
Available tools: ${availableTools.map(t => `${t.tool_name}: ${t.tool_description}`).join('\n')}
${lastResult ? `Last result: ${JSON.stringify(lastResult)}` : ''}

What should be the next step? Provide your reasoning and decide on the next action.

Format as JSON:
{
  "reasoning": "string",
  "nextAction": "string",
  "toolToUse": "tool_name or null",
  "toolParams": {}
}
`

    try {
      const response = await this.generateContent(prompt)
      
      const jsonMatch = response.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      }

      return {
        reasoning: response,
        nextAction: 'continue',
        toolToUse: undefined,
        toolParams: {}
      }
    } catch (error) {
      console.error('Reasoning step error:', error)
      return {
        reasoning: `Error in reasoning: ${error}`,
        nextAction: 'error',
        toolToUse: undefined,
        toolParams: {}
      }
    }
  }
}

export const geminiClient = new GeminiClient()