import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';

export default function Landing() {
  return (
    <div className="max-w-5xl mx-auto p-6">
      <header className="flex items-center justify-between py-6">
        <div className="text-2xl font-bold">AgentBox</div>
        <nav className="flex gap-4 text-sm">
          <Link to="/app">App</Link>
          <Link to="/app/tools">Tools</Link>
          <Link to="/app/settings">Settings</Link>
        </nav>
      </header>
      <main className="py-16 grid md:grid-cols-2 gap-8 items-center">
        <div className="space-y-6">
          <h1 className="text-4xl font-bold">Self-Evolving AI Agent Sandbox</h1>
          <p className="text-gray-700">Give the agent one tool that can create any tool. Watch it build, test, and reuse tools to complete your tasks.</p>
          <div className="flex gap-3">
            <Link to="/app"><Button>Start Agent</Button></Link>
            <a className="px-4 py-2 rounded-md border" href="https://lovable.dev" target="_blank" rel="noreferrer">Learn More</a>
          </div>
        </div>
        <div className="border rounded-md p-4 bg-white shadow-sm">
          <div className="text-sm text-gray-700">Example Task</div>
          <pre className="bg-gray-50 p-3 rounded text-sm whitespace-pre-wrap">Scrape product prices from Amazon and save to CSV</pre>
        </div>
      </main>
    </div>
  );
}
