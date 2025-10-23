export default function Settings() {
  return (
    <div className="container py-6 space-y-6">
      <h2 className="text-xl font-semibold">Settings</h2>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-4 border border-gray-800 rounded">
          <h3 className="font-semibold mb-2">API Keys</h3>
          <p className="text-sm text-gray-400">Provide your Gemini and E2B API keys in .env.local</p>
        </div>
        <div className="p-4 border border-gray-800 rounded">
          <h3 className="font-semibold mb-2">Sandbox Defaults</h3>
          <p className="text-sm text-gray-400">Configure default RAM, timeout, and packages (coming soon)</p>
        </div>
      </div>
    </div>
  );
}
