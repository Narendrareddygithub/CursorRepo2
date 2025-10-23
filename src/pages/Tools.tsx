import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/lib/store'
import { toolsApi } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { ArrowLeft, Search, Code, Trash2, Download, TrendingUp } from 'lucide-react'
import toast from 'react-hot-toast'
import { formatRelativeTime } from '@/lib/utils'
import type { Tool } from '@/lib/types'

export default function Tools() {
  const { user } = useAuthStore()
  const [tools, setTools] = useState<Tool[]>([])
  const [filteredTools, setFilteredTools] = useState<Tool[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null)

  useEffect(() => {
    if (user) {
      loadTools()
    }
  }, [user])

  useEffect(() => {
    // Filter tools based on search query
    if (searchQuery.trim()) {
      const filtered = tools.filter(tool =>
        tool.tool_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.tool_description.toLowerCase().includes(searchQuery.toLowerCase())
      )
      setFilteredTools(filtered)
    } else {
      setFilteredTools(tools)
    }
  }, [searchQuery, tools])

  const loadTools = async () => {
    if (!user) return

    try {
      const data = await toolsApi.getToolLibrary(user.id)
      setTools(data)
      setFilteredTools(data)
    } catch (error) {
      toast.error('Failed to load tools')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteTool = async (toolId: string) => {
    if (!confirm('Are you sure you want to delete this tool?')) return

    try {
      await toolsApi.deleteTool(toolId)
      toast.success('Tool deleted')
      loadTools()
    } catch (error) {
      toast.error('Failed to delete tool')
    }
  }

  const handleExportTool = (tool: Tool) => {
    const blob = new Blob([tool.tool_code], { type: 'text/x-python' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${tool.tool_name}.py`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success('Tool exported')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-pulse text-xl">Loading tools...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/app/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <h1 className="text-xl font-bold">Tool Library</h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Tools</CardTitle>
              <Code className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{tools.length}</div>
              <p className="text-xs text-muted-foreground">
                {tools.length === 0 ? 'Create your first tool' : 'in your library'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Most Used</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {tools.length > 0 ? tools[0]?.tool_name || '-' : '-'}
              </div>
              <p className="text-xs text-muted-foreground">
                {tools.length > 0 ? `${tools[0]?.usage_count || 0} uses` : 'No tools yet'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Recent</CardTitle>
              <Code className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {tools.length > 0 ? tools[tools.length - 1]?.tool_name || '-' : '-'}
              </div>
              <p className="text-xs text-muted-foreground">
                {tools.length > 0 ? formatRelativeTime(tools[tools.length - 1]?.created_at) : 'No tools yet'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search tools by name or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Tools Grid */}
        {filteredTools.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Code className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">
                {tools.length === 0 
                  ? 'No tools in your library yet. Create a sandbox and start a task to build your first tool!'
                  : 'No tools match your search query.'}
              </p>
              {tools.length === 0 && (
                <Link to="/app/dashboard">
                  <Button>Go to Dashboard</Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTools.map((tool) => (
              <Card key={tool.id} className="hover:border-primary transition-colors">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center justify-between">
                    <span className="font-mono text-primary">{tool.tool_name}</span>
                    <span className="text-xs bg-secondary px-2 py-1 rounded">
                      {tool.usage_count} uses
                    </span>
                  </CardTitle>
                  <CardDescription>{tool.tool_description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground mb-4">
                    Created {formatRelativeTime(tool.created_at)}
                  </div>
                  <div className="flex space-x-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => setSelectedTool(tool)}
                        >
                          <Code className="h-3 w-3 mr-1" />
                          View Code
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle className="font-mono">{tool.tool_name}</DialogTitle>
                        </DialogHeader>
                        <div className="mt-4">
                          <p className="text-sm text-muted-foreground mb-4">
                            {tool.tool_description}
                          </p>
                          <pre className="bg-black text-green-400 p-4 rounded text-xs overflow-x-auto">
                            <code>{tool.tool_code}</code>
                          </pre>
                        </div>
                      </DialogContent>
                    </Dialog>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleExportTool(tool)}
                    >
                      <Download className="h-3 w-3" />
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteTool(tool.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
