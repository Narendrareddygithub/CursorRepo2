export default function Settings() {
  return (
    <div className="max-w-3xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold">Settings</h1>
      <div className="space-y-2">
        <div className="text-sm text-gray-600">Provide your API keys locally in .env.local</div>
        <pre className="bg-gray-50 p-3 rounded text-sm">VITE_SUPABASE_URL=...\nVITE_SUPABASE_ANON_KEY=...\nVITE_GEMINI_API_KEY=...\nVITE_E2B_API_KEY=...</pre>
      </div>
    </div>
  );
}