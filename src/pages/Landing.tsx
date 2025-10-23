import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Zap, Code, Database, Sparkles } from 'lucide-react'

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center max-w-4xl mx-auto mb-16">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
            AgentBox
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8">
            Self-Evolving AI Agent Sandbox with Meta-Tooling
          </p>
          <p className="text-lg text-muted-foreground mb-12">
            Give your AI agent ONE tool that can create ANY tool. Watch it build its own capabilities and become smarter over time.
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/auth/signup">
              <Button size="lg" className="text-lg px-8">
                Get Started Free
              </Button>
            </Link>
            <Link to="/auth/login">
              <Button size="lg" variant="outline" className="text-lg px-8">
                Sign In
              </Button>
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card>
            <CardHeader>
              <Sparkles className="h-10 w-10 mb-2 text-primary" />
              <CardTitle>Meta-Tooling</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Agent creates its own tools dynamically based on task needs. Each tool is saved and reused.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Zap className="h-10 w-10 mb-2 text-primary" />
              <CardTitle>Self-Evolving</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Tool library grows with each task. Agent becomes more capable over time without manual intervention.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Code className="h-10 w-10 mb-2 text-primary" />
              <CardTitle>Zero Cost LLM</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Powered by Google Gemini 2.0 Flash free tier. Test and learn without API cost barriers.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Database className="h-10 w-10 mb-2 text-primary" />
              <CardTitle>Sandboxed</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Safe isolated environment for agent execution. Full Python, Node.js, and package support.
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* How It Works */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">How It Works</h2>
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">1. Assign a Task</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Type a task in natural language: "Scrape product prices from this website and save to CSV"
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">2. Agent Analyzes & Creates Tools</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Agent thinks: "I need a web scraper" → creates <code className="bg-muted px-2 py-1 rounded">web_scraper</code> tool → saves to library
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">3. Task Executed</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Agent uses the newly created tool to complete your task. Results delivered as files, data, or reports.
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">4. Tools Reused</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Next time you need web scraping, agent loads existing tool from library. Faster execution!
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-16">
          <h2 className="text-3xl font-bold mb-4">Ready to Build Your Self-Evolving Agent?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Start with the free tier. No credit card required.
          </p>
          <Link to="/auth/signup">
            <Button size="lg" className="text-lg px-12">
              Create Your Agent
            </Button>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t py-8 mt-16">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© 2025 AgentBox. Built with React + Vite + Supabase + Gemini.</p>
          <p className="mt-2 text-sm">
            Powered by Google Gemini 2.0 Flash (Free) • E2B Sandboxes • Supabase
          </p>
        </div>
      </footer>
    </div>
  )
}
