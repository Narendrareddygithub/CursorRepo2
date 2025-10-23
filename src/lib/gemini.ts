import { GoogleGenerativeAI } from '@google/generative-ai'
import type { ToolSpec, ToolCreatorInput, GeminiFunctionCall } from './types'

const apiKey = import.meta.env.VITE_GEMINI_API_KEY
const modelName = import.meta.env.VITE_GEMINI_MODEL || 'gemini-2.0-flash-exp'

if (!apiKey) {
  console.warn('Gemini API key not found. Please set VITE_GEMINI_API_KEY in your .env file.')
}

const genAI = new GoogleGenerativeAI(apiKey || '')

// System prompt for meta-tooling agent
export const META_TOOLING_SYSTEM_PROMPT = `You are an AI agent with meta-tooling capabilities. Your unique ability is to CREATE new tools when you need them.

CORE PRINCIPLE:
- You start with ONE tool: tool_creator
- When you encounter a task that requires a capability you don't have, you CREATE that tool
- Once created, the tool is saved to your library and available for all future tasks

TOOL CREATION GUIDELINES:
1. Before creating a tool, check if a similar tool exists in your library
2. Design tools to be reusable (parameterized, not task-specific)
3. Follow the standard tool template structure
4. Test the tool after creation
5. Name tools descriptively using snake_case (e.g., web_scraper, csv_analyzer)

TASK EXECUTION FLOW:
1. Analyze the task requirements
2. Identify required capabilities
3. Check tool library for existing tools
4. Create missing tools using tool_creator
5. Execute tools to complete task
6. Return results with clear summary

Remember: Every tool you create makes you more capable for future tasks. Build general-purpose tools that can be reused.

IMPORTANT: Always explain your reasoning before taking action. Use the ReAct pattern:
- Thought: Analyze what needs to be done
- Action: Choose or create a tool
- Observation: Review the result
- Repeat until task is complete`

// Tool creator function definition for Gemini
export const toolCreatorFunction = {
  name: 'tool_creator',
  description: 'Creates a new custom tool for future use. Use this when you need a capability that doesn\'t exist in the current tool library. The tool will be saved as Python code and can be reused in future tasks.',
  parameters: {
    type: 'object',
    properties: {
      tool_name: {
        type: 'string',
        description: 'Unique name for the tool in snake_case (e.g., web_scraper, data_analyzer)'
      },
      tool_description: {
        type: 'string',
        description: 'Clear description of what the tool does and when to use it'
      },
      input_parameters: {
        type: 'array',
        description: 'List of input parameters the tool accepts',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string', description: 'Parameter name' },
            type: { type: 'string', description: 'Parameter type (string, number, boolean, array, object)' },
            description: { type: 'string', description: 'What this parameter is for' },
            required: { type: 'boolean', description: 'Whether this parameter is required' }
          },
          required: ['name', 'type', 'description']
        }
      },
      implementation_plan: {
        type: 'string',
        description: 'Step-by-step plan for implementing the tool logic. Be specific about libraries needed (requests, beautifulsoup4, pandas, etc.)'
      }
    },
    required: ['tool_name', 'tool_description', 'input_parameters', 'implementation_plan']
  }
}

export class GeminiAgent {
  private model: any
  private chat: any
  private history: any[] = []

  constructor(toolLibrary: ToolSpec[] = []) {
    this.model = genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: this.buildSystemPrompt(toolLibrary)
    })
  }

  private buildSystemPrompt(toolLibrary: ToolSpec[]): string {
    let prompt = META_TOOLING_SYSTEM_PROMPT

    if (toolLibrary.length > 0) {
      prompt += '\n\nYOUR CURRENT TOOL LIBRARY:\n'
      toolLibrary.forEach((tool) => {
        prompt += `\n- ${tool.name}: ${tool.description}`
        const params = Object.keys(tool.input_schema.properties)
        if (params.length > 0) {
          prompt += `\n  Parameters: ${params.join(', ')}`
        }
      })
      prompt += '\n\nBefore creating a new tool, check if any existing tool can be used or adapted.'
    } else {
      prompt += '\n\nYOUR TOOL LIBRARY IS EMPTY. You will need to create tools to complete tasks.'
    }

    return prompt
  }

  async startTask(taskDescription: string): Promise<void> {
    // Initialize chat with tool creator function
    this.chat = this.model.startChat({
      history: this.history,
      tools: [{ functionDeclarations: [toolCreatorFunction] }],
    })

    // Send initial task
    const result = await this.chat.sendMessage(taskDescription)
    this.history.push(
      { role: 'user', parts: [{ text: taskDescription }] },
      { role: 'model', parts: result.response.candidates[0].content.parts }
    )
  }

  async processResponse(response: any): Promise<{
    type: 'text' | 'function_call' | 'complete'
    content?: string
    functionCall?: GeminiFunctionCall
  }> {
    const candidate = response.candidates?.[0]
    if (!candidate) {
      return { type: 'complete', content: 'No response from model' }
    }

    const parts = candidate.content.parts
    
    // Check for function call
    for (const part of parts) {
      if (part.functionCall) {
        return {
          type: 'function_call',
          functionCall: {
            name: part.functionCall.name,
            args: part.functionCall.args
          }
        }
      }
    }

    // Check for text response
    const textPart = parts.find((p: any) => p.text)
    if (textPart) {
      return {
        type: 'text',
        content: textPart.text
      }
    }

    // Check if task is complete
    if (candidate.finishReason === 'STOP') {
      return { type: 'complete' }
    }

    return { type: 'text', content: 'Processing...' }
  }

  async sendFunctionResult(functionName: string, result: any): Promise<any> {
    const response = await this.chat.sendMessage([
      {
        functionResponse: {
          name: functionName,
          response: result
        }
      }
    ])

    this.history.push({
      role: 'function',
      parts: [{ functionResponse: { name: functionName, response: result } }]
    })

    return response
  }

  async continueChat(message: string): Promise<any> {
    const response = await this.chat.sendMessage(message)
    this.history.push(
      { role: 'user', parts: [{ text: message }] },
      { role: 'model', parts: response.response.candidates[0].content.parts }
    )
    return response
  }

  getHistory() {
    return this.history
  }

  clearHistory() {
    this.history = []
  }
}

// Helper function to generate Python tool code from specification
export function generateToolCode(input: ToolCreatorInput): string {
  const { tool_name, tool_description, input_parameters, implementation_plan } = input

  // Build input schema
  const properties: Record<string, any> = {}
  const required: string[] = []
  
  input_parameters.forEach((param) => {
    properties[param.name] = {
      type: param.type,
      description: param.description
    }
    if (param.required !== false) {
      required.push(param.name)
    }
  })

  // Build parameter extraction code
  const paramExtractions = input_parameters
    .map((p) => `    ${p.name} = tool_use["input"]["${p.name}"]`)
    .join('\n')

  // Generate implementation based on plan
  const implementation = generateImplementation(tool_name, implementation_plan, input_parameters)

  const code = `"""
${tool_description}

Implementation Plan:
${implementation_plan}
"""

from typing import Any, Dict, List
import json

TOOL_SPEC = {
    "name": "${tool_name}",
    "description": "${tool_description}",
    "input_schema": {
        "type": "object",
        "properties": ${JSON.stringify(properties, null, 8).replace(/\n/g, '\n        ')},
        "required": ${JSON.stringify(required)}
    }
}

def ${tool_name}(tool_use: Dict[str, Any]) -> Dict[str, Any]:
    """
    ${tool_description}
    """
    tool_use_id = tool_use["toolUseId"]
    
    try:
        # Extract inputs
${paramExtractions}
        
        # Tool implementation
${implementation}
        
        # Return success result
        return {
            "toolUseId": tool_use_id,
            "status": "success",
            "content": [{"text": f"Tool ${tool_name} executed successfully. Result: {result}"}]
        }
    except Exception as e:
        # Return error result
        return {
            "toolUseId": tool_use_id,
            "status": "error",
            "content": [{"text": f"Error in ${tool_name}: {str(e)}"}]
        }

# Execute if run directly
if __name__ == "__main__":
    # Test the tool
    test_input = {
        "toolUseId": "test-001",
        "input": {
${input_parameters.map((p) => `            "${p.name}": "test_value"`).join(',\n')}
        }
    }
    result = ${tool_name}(test_input)
    print(json.dumps(result, indent=2))
`

  return code
}

function generateImplementation(toolName: string, plan: string, params: any[]): string {
  // This is a simplified implementation generator
  // In production, you'd use Gemini's code execution or more sophisticated generation
  
  const lines = [
    '        # TODO: Implement based on plan',
    '        # ' + plan.split('\n').join('\n        # '),
    '',
  ]

  // Add common patterns based on tool name
  if (toolName.includes('scraper') || toolName.includes('web')) {
    lines.push('        # Example: Use requests and BeautifulSoup')
    lines.push('        # import requests')
    lines.push('        # from bs4 import BeautifulSoup')
    lines.push('        # response = requests.get(url)')
    lines.push('        # soup = BeautifulSoup(response.content, "html.parser")')
  } else if (toolName.includes('data') || toolName.includes('csv')) {
    lines.push('        # Example: Use pandas for data processing')
    lines.push('        # import pandas as pd')
    lines.push('        # df = pd.read_csv(file_path)')
  } else if (toolName.includes('file')) {
    lines.push('        # Example: File operations')
    lines.push('        # with open(file_path, "r") as f:')
    lines.push('        #     content = f.read()')
  }

  lines.push('')
  lines.push('        result = "Tool executed successfully"')
  
  return lines.join('\n')
}
