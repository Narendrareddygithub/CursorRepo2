import { useEffect, useState } from 'react';
import type { Tool } from '@/lib/types';

export default function ToolLibrary() {
  const [tools, setTools] = useState<Tool[]>([]);
  useEffect(() => {
    // TODO: fetch from Supabase
    setTools([]);
  }, []);

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
      {tools.length === 0 && (
        <div className="col-span-full text-center text-gray-500 text-sm">
          No tools yet. Start a task to let the agent create tools.
        </div>
      )}
      {tools.map((tool) => (
        <div key={tool.id} className="border border-gray-800 rounded p-4">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold">{tool.tool_name}</h4>
            <span className="text-xs text-gray-500">v{tool.version}</span>
          </div>
          <p className="text-sm text-gray-400 mt-1">{tool.tool_description}</p>
          <div className="text-xs text-gray-500 mt-2">Used {tool.usage_count} times</div>
          <div className="mt-3 flex gap-2">
            <button className="px-2 py-1 text-xs border border-gray-700 rounded">Edit</button>
            <button className="px-2 py-1 text-xs border border-gray-700 rounded">Export</button>
            <button className="px-2 py-1 text-xs border border-gray-700 rounded">Test</button>
          </div>
        </div>
      ))}
    </div>
  );
}
