import { Sandbox } from '@e2b/sdk'
import type { Sandbox as SandboxType } from './types'

const apiKey = import.meta.env.VITE_E2B_API_KEY

if (!apiKey) {
  throw new Error('Missing VITE_E2B_API_KEY environment variable')
}

export class E2BClient {
  private apiKey = apiKey

  async createSandbox(config: {
    cpu: number
    memory: number
    timeout: number
  }): Promise<SandboxType> {
    try {
      const sandbox = await Sandbox.create({
        template: 'base',
        apiKey: this.apiKey,
        metadata: {
          cpu: config.cpu,
          memory: config.memory,
          timeout: config.timeout
        }
      })

      // Install common packages
      await sandbox.installPackages([
        'requests',
        'beautifulsoup4',
        'pandas',
        'numpy',
        'matplotlib',
        'seaborn',
        'pillow',
        'openpyxl',
        'selenium',
        'scrapy'
      ])

      return {
        id: '', // Will be set by caller
        user_id: '', // Will be set by caller
        e2b_sandbox_id: sandbox.id,
        status: 'running',
        created_at: new Date().toISOString(),
        config
      }
    } catch (error) {
      console.error('E2B sandbox creation error:', error)
      throw new Error(`Failed to create sandbox: ${error}`)
    }
  }

  async executeCode(sandboxId: string, code: string): Promise<{
    success: boolean
    output: string
    error?: string
  }> {
    try {
      const sandbox = new Sandbox({ id: sandboxId, apiKey: this.apiKey })
      
      const result = await sandbox.runCode({
        code,
        language: 'python'
      })

      return {
        success: !result.error,
        output: result.text || result.error || '',
        error: result.error
      }
    } catch (error) {
      console.error('Code execution error:', error)
      return {
        success: false,
        output: '',
        error: `Execution failed: ${error}`
      }
    }
  }

  async executeTool(
    sandboxId: string, 
    toolCode: string, 
    toolName: string, 
    params: any
  ): Promise<{
    success: boolean
    result: any
    error?: string
  }> {
    try {
      const sandbox = new Sandbox({ id: sandboxId, apiKey: this.apiKey })
      
      // Save tool to sandbox
      await sandbox.filesystem.write(`/tmp/${toolName}.py`, toolCode)
      
      // Create execution script
      const executionScript = `
import sys
sys.path.append('/tmp')
from ${toolName} import ${toolName}
import json

# Mock ToolUse object
tool_use = {
    "toolUseId": "exec_${Date.now()}",
    "input": ${JSON.stringify(params)}
}

try:
    result = ${toolName}(tool_use)
    print(json.dumps(result))
except Exception as e:
    print(json.dumps({
        "toolUseId": "exec_${Date.now()}",
        "status": "error",
        "content": [{"text": f"Error: {str(e)}"}]
    }))
`

      const result = await sandbox.runCode({
        code: executionScript,
        language: 'python'
      })

      if (result.error) {
        return {
          success: false,
          result: null,
          error: result.error
        }
      }

      try {
        const parsedResult = JSON.parse(result.text)
        return {
          success: parsedResult.status === 'success',
          result: parsedResult,
          error: parsedResult.status === 'error' ? parsedResult.content[0]?.text : undefined
        }
      } catch (parseError) {
        return {
          success: false,
          result: null,
          error: `Failed to parse result: ${result.text}`
        }
      }
    } catch (error) {
      console.error('Tool execution error:', error)
      return {
        success: false,
        result: null,
        error: `Tool execution failed: ${error}`
      }
    }
  }

  async uploadFile(sandboxId: string, path: string, content: string): Promise<boolean> {
    try {
      const sandbox = new Sandbox({ id: sandboxId, apiKey: this.apiKey })
      await sandbox.filesystem.write(path, content)
      return true
    } catch (error) {
      console.error('File upload error:', error)
      return false
    }
  }

  async downloadFile(sandboxId: string, path: string): Promise<string | null> {
    try {
      const sandbox = new Sandbox({ id: sandboxId, apiKey: this.apiKey })
      const content = await sandbox.filesystem.read(path)
      return content
    } catch (error) {
      console.error('File download error:', error)
      return null
    }
  }

  async listFiles(sandboxId: string, path: string = '/'): Promise<string[]> {
    try {
      const sandbox = new Sandbox({ id: sandboxId, apiKey: this.apiKey })
      const files = await sandbox.filesystem.list(path)
      return files.map(f => f.name)
    } catch (error) {
      console.error('File listing error:', error)
      return []
    }
  }

  async terminateSandbox(sandboxId: string): Promise<boolean> {
    try {
      const sandbox = new Sandbox({ id: sandboxId, apiKey: this.apiKey })
      await sandbox.close()
      return true
    } catch (error) {
      console.error('Sandbox termination error:', error)
      return false
    }
  }

  async getSandboxStatus(sandboxId: string): Promise<'running' | 'stopped' | 'terminated'> {
    try {
      const sandbox = new Sandbox({ id: sandboxId, apiKey: this.apiKey })
      // E2B doesn't have a direct status check, so we'll try to ping it
      await sandbox.runCode({ code: 'print("ping")', language: 'python' })
      return 'running'
    } catch (error) {
      return 'terminated'
    }
  }
}

export const e2bClient = new E2BClient()