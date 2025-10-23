import Button from '@/components/ui/Button';

export default function ToolCard({ tool, onTest }: { tool: any; onTest: (tool: any) => void }) {
  return (
    <div className="border rounded-md p-4 space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-semibold">{tool.tool_name}</div>
          <div className="text-gray-600 text-sm">{tool.tool_description}</div>
        </div>
        <div className="text-sm text-gray-500">v{tool.version} · {tool.usage_count} uses</div>
      </div>
      <details>
        <summary className="cursor-pointer text-sm text-blue-700">Code Preview</summary>
        <pre className="bg-gray-50 p-2 rounded text-xs overflow-auto max-h-48 whitespace-pre-wrap">{tool.tool_code}</pre>
      </details>
      <div className="flex gap-2">
        <Button onClick={() => onTest(tool)} className="px-3 py-1 text-sm">Test</Button>
        <button className="px-3 py-1 text-sm rounded-md border">Export</button>
      </div>
    </div>
  );
}
