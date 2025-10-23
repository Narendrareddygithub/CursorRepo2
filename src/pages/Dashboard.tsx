import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/lib/store'
import { tasksApi, sandboxesApi } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatRelativeTime } from '@/lib/utils'
import { Plus, Terminal, Wrench, Settings, LogOut, CheckCircle, XCircle, Clock, Play } from 'lucide-react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import type { Task, Sandbox } from '@/lib/types'

export default function Dashboard() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [tasks, setTasks] = useState<Task[]>([])
  const [sandboxes, setSandboxes] = useState<Sandbox[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [user])

  const loadData = async () => {
    if (!user) return

    try {
      const [tasksData, sandboxesData] = await Promise.all([
        tasksApi.getTaskHistory(user.id, 20),
        sandboxesApi.getActiveSandboxes(user.id)
      ])
      
      setTasks(tasksData)
      setSandboxes(sandboxesData)
    } catch (error) {
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateSandbox = async () => {
    if (!user) return

    try {
      const sandbox = await sandboxesApi.createSandbox({
        user_id: user.id,
        config: {
          memory_mb: 2048,
          timeout_minutes: 60,
          internet_enabled: true
        }
      })

      toast.success('Sandbox created!')
      navigate(`/app/sandbox/${sandbox.id}`)
    } catch (error) {
      toast.error('Failed to create sandbox')
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/')
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-500" />
      case 'running':
        return <Play className="h-5 w-5 text-blue-500 animate-pulse" />
      default:
        return <Clock className="h-5 w-5 text-gray-500" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-pulse text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link to="/app/dashboard" className="text-2xl font-bold">
              AgentBox
            </Link>
            <div className="flex space-x-4">
              <Link to="/app/dashboard">
                <Button variant="ghost" size="sm">
                  <Terminal className="h-4 w-4 mr-2" />
                  Dashboard
                </Button>
              </Link>
              <Link to="/app/tools">
                <Button variant="ghost" size="sm">
                  <Wrench className="h-4 w-4 mr-2" />
                  Tools
                </Button>
              </Link>
              <Link to="/app/settings">
                <Button variant="ghost" size="sm">
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </Button>
              </Link>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-muted-foreground">{user?.email}</span>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
            <p className="text-muted-foreground">
              Manage your AI agent sandboxes and tasks
            </p>
          </div>
          <Button size="lg" onClick={handleCreateSandbox}>
            <Plus className="h-5 w-5 mr-2" />
            New Sandbox
          </Button>
        </div>

        {/* Active Sandboxes */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Active Sandboxes</h2>
          {sandboxes.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Terminal className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground mb-4">
                  No active sandboxes. Create one to get started!
                </p>
                <Button onClick={handleCreateSandbox}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Sandbox
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sandboxes.map((sandbox) => (
                <Card key={sandbox.id} className="hover:border-primary cursor-pointer transition-colors">
                  <Link to={`/app/sandbox/${sandbox.id}`}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span>Sandbox</span>
                        <span className={`text-sm px-2 py-1 rounded ${
                          sandbox.status === 'running' ? 'bg-green-100 text-green-800' :
                          sandbox.status === 'creating' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {sandbox.status}
                        </span>
                      </CardTitle>
                      <CardDescription>
                        Created {formatRelativeTime(sandbox.created_at)}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-sm space-y-1">
                        <p>Memory: {sandbox.config.memory_mb}MB</p>
                        <p>Timeout: {sandbox.config.timeout_minutes}min</p>
                        <p>Internet: {sandbox.config.internet_enabled ? 'Enabled' : 'Disabled'}</p>
                      </div>
                    </CardContent>
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Recent Tasks */}
        <div>
          <h2 className="text-2xl font-bold mb-4">Recent Tasks</h2>
          {tasks.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">
                  No tasks yet. Create a sandbox and start your first task!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {tasks.map((task) => (
                <Card key={task.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">
                          {task.description}
                        </CardTitle>
                        <CardDescription className="flex items-center space-x-4">
                          <span>{formatRelativeTime(task.created_at)}</span>
                          {task.result?.tools_created && task.result.tools_created.length > 0 && (
                            <span className="text-primary">
                              {task.result.tools_created.length} tool(s) created
                            </span>
                          )}
                        </CardDescription>
                      </div>
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(task.status)}
                        <span className="text-sm capitalize">{task.status}</span>
                      </div>
                    </div>
                  </CardHeader>
                  {task.result && task.status === 'completed' && (
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        {task.result.message}
                      </p>
                      {task.result.tools_created && task.result.tools_created.length > 0 && (
                        <div className="mt-2">
                          <span className="text-sm font-medium">Tools created: </span>
                          <span className="text-sm text-primary">
                            {task.result.tools_created.join(', ')}
                          </span>
                        </div>
                      )}
                    </CardContent>
                  )}
                  {task.result && task.status === 'failed' && (
                    <CardContent>
                      <p className="text-sm text-destructive">
                        {task.result.error || 'Task failed'}
                      </p>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
