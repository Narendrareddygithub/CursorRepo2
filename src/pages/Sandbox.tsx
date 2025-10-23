import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuthStore, useSandboxStore, useAgentStore } from '@/lib/store'
import { sandboxesApi, logsApi, tasksApi } from '@/lib/supabase'
import { runAgent } from '@/lib/agent'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Play, Square, ArrowLeft, Zap, FileCode, Activity } from 'lucide-react'
import toast from 'react-hot-toast'
import type { Log } from '@/lib/types'

export default function Sandbox() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { activeSandbox, logs, setActiveSandbox, addLog, clearLogs } = useSandboxStore()
  const { isRunning, currentTask, messages, setIsRunning, setCurrentTask, addMessage, clearMessages } = useAgentStore()
  
  const [taskInput, setTaskInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [toolsCreated, setToolsCreated] = useState<string[]>([])
  const [toolsUsed, setToolsUsed] = useState<string[]>([])
  const logsEndRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (id && user) {
      loadSandbox()
    }
  }, [id, user])

  useEffect(() => {
    // Scroll to bottom of logs
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  useEffect(() => {
    // Scroll to bottom of messages
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const loadSandbox = async () => {
    if (!id || !user) return

    try {
      const sandbox = await sandboxesApi.getSandbox(id)
      
      if (sandbox.user_id !== user.id) {
        toast.error('Access denied')
        navigate('/app/dashboard')
        return
      }

      setActiveSandbox(sandbox)
      
      // Load logs
      const logsData = await logsApi.getLogs(id)
      logsData.forEach(addLog)

      // Subscribe to real-time logs
      const subscription = logsApi.subscribeToLogs(id, (log: Log) => {
        addLog(log)
      })

      setLoading(false)

      return () => {
        subscription.unsubscribe()
      }
    } catch (error) {
      toast.error('Failed to load sandbox')
      navigate('/app/dashboard')
    }
  }

  const handleStartTask = async () => {
    if (!taskInput.trim() || !id || !user) return

    if (isRunning) {
      toast.error('A task is already running')
      return
    }

    try {
      setIsRunning(true)
      clearMessages()
      setToolsCreated([])
      setToolsUsed([])

      // Create task in database
      const task = await tasksApi.createTask({
        sandbox_id: id,
        user_id: user.id,
        description: taskInput
      })

      setCurrentTask(task)

      // Log start
      await logsApi.createLog({
        sandbox_id: id,
        task_id: task.id,
        log_level: 'info',
        message: `Starting task: ${taskInput}`,
        metadata: {}
      })

      // Run agent
      const result = await runAgent(taskInput, {
        taskId: task.id,
        sandboxId: id,
        userId: user.id,
        onLog: async (message, level) => {
          await logsApi.createLog({
            sandbox_id: id,
            task_id: task.id,
            log_level: level,
            message,
            metadata: {}
          })
        },
        onMessage: (message, role) => {
          addMessage({
            role: role === 'agent' ? 'assistant' : 'system',
            content: message,
            timestamp: new Date().toISOString()
          })
        },
        onToolCreated: (toolName) => {
          setToolsCreated(prev => [...prev, toolName])
          toast.success(`Tool created: ${toolName}`)
        },
        onToolUsed: (toolName) => {
          setToolsUsed(prev => [...prev, toolName])
        }
      })

      if (result.success) {
        toast.success('Task completed successfully!')
      } else {
        toast.error('Task failed: ' + result.message)
      }

    } catch (error) {
      toast.error('Failed to execute task')
      console.error(error)
    } finally {
      setIsRunning(false)
    }
  }

  const handleStopTask = () => {
    setIsRunning(false)
    toast.info('Stopping task...')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-pulse text-xl">Loading sandbox...</div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="border-b bg-card px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/app/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <h1 className="text-xl font-bold">Sandbox</h1>
          <span className={`text-sm px-2 py-1 rounded ${
            activeSandbox?.status === 'running' ? 'bg-green-100 text-green-800' :
            activeSandbox?.status === 'creating' ? 'bg-blue-100 text-blue-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {activeSandbox?.status}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <Link to="/app/tools">
            <Button variant="outline" size="sm">
              <FileCode className="h-4 w-4 mr-2" />
              Tool Library
            </Button>
          </Link>
        </div>
      </div>

      {/* Main 3-Panel Layout */}
      <div className="flex-1 grid grid-cols-12 gap-4 p-4 overflow-hidden">
        {/* Left Panel: Task Input & Chat */}
        <div className="col-span-3 flex flex-col space-y-4 overflow-hidden">
          <Card className="flex-shrink-0">
            <CardHeader>
              <CardTitle className="text-lg">Task Input</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                placeholder="Describe your task in natural language...&#10;&#10;Example: 'Scrape product prices from https://example.com and save to CSV'"
                value={taskInput}
                onChange={(e) => setTaskInput(e.target.value)}
                rows={6}
                disabled={isRunning}
                className="resize-none"
              />
              <div className="flex space-x-2">
                {!isRunning ? (
                  <Button onClick={handleStartTask} className="flex-1" disabled={!taskInput.trim()}>
                    <Play className="h-4 w-4 mr-2" />
                    Start Task
                  </Button>
                ) : (
                  <Button onClick={handleStopTask} variant="destructive" className="flex-1">
                    <Square className="h-4 w-4 mr-2" />
                    Stop
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Agent Messages */}
          <Card className="flex-1 flex flex-col overflow-hidden">
            <CardHeader className="flex-shrink-0">
              <CardTitle className="text-lg">Agent Thinking</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto space-y-2">
              {messages.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Agent messages will appear here...
                </p>
              ) : (
                <>
                  {messages.map((msg, idx) => (
                    <div key={idx} className={`p-3 rounded text-sm ${
                      msg.role === 'assistant' 
                        ? 'bg-primary/10 border-l-4 border-primary' 
                        : 'bg-secondary'
                    }`}>
                      <div className="font-medium mb-1 text-xs text-muted-foreground">
                        {msg.role === 'assistant' ? 'Agent' : 'System'}
                      </div>
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Center Panel: Terminal/Files */}
        <div className="col-span-6">
          <Card className="h-full flex flex-col">
            <CardHeader className="flex-shrink-0">
              <Tabs defaultValue="terminal" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="terminal">Terminal</TabsTrigger>
                  <TabsTrigger value="files">Files</TabsTrigger>
                </TabsList>
                <TabsContent value="terminal" className="mt-4">
                  <div className="bg-black text-green-400 p-4 rounded font-mono text-sm h-[calc(100vh-280px)] overflow-y-auto">
                    <div className="mb-2">AgentBox Terminal - Ready</div>
                    <div className="mb-2">─────────────────────────────</div>
                    {logs.filter(log => log.log_level === 'info' || log.log_level === 'success').map((log, idx) => (
                      <div key={idx} className="mb-1">
                        <span className="text-gray-500">[{new Date(log.created_at).toLocaleTimeString()}]</span> {log.message}
                      </div>
                    ))}
                    {logs.length === 0 && (
                      <div className="text-gray-500">Waiting for task execution...</div>
                    )}
                    <div ref={logsEndRef} />
                  </div>
                </TabsContent>
                <TabsContent value="files" className="mt-4">
                  <div className="h-[calc(100vh-280px)] overflow-y-auto">
                    <p className="text-sm text-muted-foreground p-4">
                      File browser coming soon. Tool-generated files will appear here.
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </CardHeader>
          </Card>
        </div>

        {/* Right Panel: Status & Logs */}
        <div className="col-span-3 flex flex-col space-y-4 overflow-hidden">
          {/* Status Card */}
          <Card className="flex-shrink-0">
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Activity className="h-5 w-5 mr-2" />
                Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Task Status:</span>
                <span className={`font-medium ${
                  isRunning ? 'text-blue-500' : currentTask?.status === 'completed' ? 'text-green-500' : ''
                }`}>
                  {isRunning ? 'Running' : currentTask?.status || 'Idle'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tools Created:</span>
                <span className="font-medium text-primary">{toolsCreated.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tools Used:</span>
                <span className="font-medium">{toolsUsed.length}</span>
              </div>
            </CardContent>
          </Card>

          {/* Tool Activity */}
          {toolsCreated.length > 0 && (
            <Card className="flex-shrink-0">
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <Zap className="h-5 w-5 mr-2 text-primary" />
                  Tools Created
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {toolsCreated.map((tool, idx) => (
                  <div key={idx} className="flex items-center space-x-2 text-sm bg-primary/10 p-2 rounded">
                    <FileCode className="h-4 w-4 text-primary" />
                    <span className="font-mono">{tool}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Event Logs */}
          <Card className="flex-1 flex flex-col overflow-hidden">
            <CardHeader className="flex-shrink-0">
              <CardTitle className="text-lg">Event Log</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto space-y-1">
              {logs.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No events yet
                </p>
              ) : (
                <>
                  {logs.map((log, idx) => (
                    <div key={idx} className={`text-xs p-2 rounded ${
                      log.log_level === 'error' ? 'bg-red-100 text-red-800' :
                      log.log_level === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                      log.log_level === 'success' ? 'bg-green-100 text-green-800' :
                      'bg-secondary'
                    }`}>
                      <span className="font-medium">[{log.log_level.toUpperCase()}]</span> {log.message}
                    </div>
                  ))}
                  <div ref={logsEndRef} />
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
