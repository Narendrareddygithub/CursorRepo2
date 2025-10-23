import { Link } from 'react-router-dom';
import TaskInput from '@/components/sandbox/TaskInput';
import Terminal from '@/components/sandbox/Terminal';
import LogViewer from '@/components/sandbox/LogViewer';
import ToolActivity from '@/components/sandbox/ToolActivity';
import { useState } from 'react';
import { useCreateSandbox, useExecuteTask } from '@/hooks/useSandbox';

export default function AppShell() {
  const [logs, setLogs] = useState('');
  const [logEntries, setLogEntries] = useState<Array<{ level: string; message: string }>>([]);
  const [tools, setTools] = useState<Array<{ name: string; status: string }>>([]);
  const createSandbox = useCreateSandbox();
  const executeTask = useExecuteTask();

  async function handleStartTask(text: string) {
    setLogs((l) => l + `\nCreating sandbox...`);
    const sandbox = await createSandbox.mutateAsync();
    setLogs((l) => l + `\nSandbox ready: ${sandbox?.id || 'guest'}`);

    setLogEntries((e) => [...e, { level: 'info', message: 'Starting task' }]);
    const res = await executeTask.mutateAsync({ sandboxId: sandbox.id, description: text });
    setLogs((l) => l + `\n${res?.stdout || 'Task executed (mock).'}\n`);
    setTools((ts) => [...ts, { name: 'tool_creator', status: 'invoked (mock)' }]);
  }

  return (
    <div className="h-screen grid grid-rows-[auto,1fr]">
      <header className="border-b bg-white">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="font-bold">AgentBox</div>
          <nav className="flex gap-4 text-sm">
            <Link to="/app/tools">Tools</Link>
            <Link to="/app/settings">Settings</Link>
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto w-full p-4 grid grid-cols-12 gap-4">
        <section className="col-span-3 space-y-4">
          <TaskInput onStart={handleStartTask} />
        </section>
        <section className="col-span-6 space-y-4">
          <div>
            <div className="text-sm font-medium mb-2">Terminal</div>
            <Terminal logs={logs} />
          </div>
          <div>
            <div className="text-sm font-medium mb-2">Logs</div>
            <LogViewer entries={logEntries} />
          </div>
        </section>
        <aside className="col-span-3 space-y-4">
          <div className="text-sm font-medium">Tool Activity</div>
          <ToolActivity items={tools} />
        </aside>
      </main>
    </div>
  );
}
