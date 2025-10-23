import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div className="container py-16">
      <header className="text-center space-y-4">
        <h1 className="text-4xl font-bold">AgentBox</h1>
        <p className="text-gray-400">Self-evolving AI agent sandbox with meta-tooling</p>
        <div className="flex justify-center gap-4 pt-6">
          <Link to="/app" className="px-4 py-2 bg-indigo-600 rounded hover:bg-indigo-500">
            Start Agent
          </Link>
          <a href="https://lovable.dev" target="_blank" className="px-4 py-2 border border-gray-700 rounded">Learn More</a>
        </div>
      </header>

      <section className="mt-16 grid md:grid-cols-3 gap-6">
        <div className="p-6 border border-gray-800 rounded-lg">
          <h3 className="font-semibold mb-2">Meta-Tooling</h3>
          <p className="text-sm text-gray-400">Agent creates tools on demand and reuses them.</p>
        </div>
        <div className="p-6 border border-gray-800 rounded-lg">
          <h3 className="font-semibold mb-2">Zero-Cost LLM</h3>
          <p className="text-sm text-gray-400">Powered by Gemini Flash free tier.</p>
        </div>
        <div className="p-6 border border-gray-800 rounded-lg">
          <h3 className="font-semibold mb-2">Web-First</h3>
          <p className="text-sm text-gray-400">Runs in your browser, no install.</p>
        </div>
      </section>
    </div>
  );
}
