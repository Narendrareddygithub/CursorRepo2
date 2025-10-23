import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Key, Save, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Settings() {
  const { user } = useAuthStore()
  const [geminiKey, setGeminiKey] = useState('')
  const [e2bKey, setE2bKey] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    // Load API keys from localStorage (in production, use encrypted storage)
    const storedGeminiKey = localStorage.getItem('gemini_api_key') || ''
    const storedE2bKey = localStorage.getItem('e2b_api_key') || ''
    setGeminiKey(storedGeminiKey)
    setE2bKey(storedE2bKey)
  }, [])

  const handleSave = async () => {
    setSaving(true)

    try {
      // Save to localStorage (in production, encrypt and save to Supabase)
      localStorage.setItem('gemini_api_key', geminiKey)
      localStorage.setItem('e2b_api_key', e2bKey)

      toast.success('Settings saved successfully!')
    } catch (error) {
      toast.error('Failed to save settings')
    } finally {
      setSaving(false)
    }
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
          <h1 className="text-xl font-bold">Settings</h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Account Info */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>Your account details</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm font-medium">Email:</span>
                <span className="text-sm text-muted-foreground">{user?.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">User ID:</span>
                <span className="text-sm text-muted-foreground font-mono">{user?.id}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* API Keys */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Key className="h-5 w-5 mr-2" />
              API Keys
            </CardTitle>
            <CardDescription>
              Configure your API keys for Gemini and E2B services
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Gemini API Key */}
            <div>
              <label htmlFor="geminiKey" className="block text-sm font-medium mb-2">
                Google Gemini API Key
              </label>
              <Input
                id="geminiKey"
                type="password"
                placeholder="AIza..."
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Get your free API key from{' '}
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Google AI Studio
                </a>
              </p>
            </div>

            {/* E2B API Key */}
            <div>
              <label htmlFor="e2bKey" className="block text-sm font-medium mb-2">
                E2B API Key
              </label>
              <Input
                id="e2bKey"
                type="password"
                placeholder="e2b_..."
                value={e2bKey}
                onChange={(e) => setE2bKey(e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Get your API key from{' '}
                <a
                  href="https://e2b.dev/docs"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  E2B Documentation
                </a>
                {' '}($100 free credits)
              </p>
            </div>

            <Button onClick={handleSave} disabled={saving} className="w-full">
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </CardContent>
        </Card>

        {/* Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertCircle className="h-5 w-5 mr-2" />
              Important Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <h4 className="font-medium mb-1">Free Tier Limits</h4>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>Gemini: 15 requests per minute (free tier)</li>
                <li>E2B: $100 free credits (~200 sandbox hours)</li>
                <li>Supabase: 500MB database, 1GB storage</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-1">Security Note</h4>
              <p className="text-muted-foreground">
                API keys are currently stored locally in your browser. In production, they should be encrypted and stored securely in Supabase.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-1">Tool Library</h4>
              <p className="text-muted-foreground">
                Tools you create are automatically saved to your library and persist across sessions.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
