import { useState } from 'react';

type Props = { sandboxId: string };

export default function TaskInput({ sandboxId }: Props) {
  const [task, setTask] = useState('Scrape product prices from Amazon and save to CSV');
  const [loading, setLoading] = useState(false);

  async function startTask() {
    setLoading(true);
    try {
      // TODO: call Supabase edge function execute-task
      console.log('Start task for sandbox', sandboxId, task);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-4 border border-gray-800 rounded space-y-3">
      <h3 className="font-semibold">Task</h3>
      <textarea
        className="w-full h-32 bg-transparent border border-gray-800 rounded p-2 text-sm"
        value={task}
        onChange={(e) => setTask(e.target.value)}
      />
      <button
        className="px-3 py-2 bg-indigo-600 rounded disabled:opacity-50"
        onClick={startTask}
        disabled={loading}
      >
        {loading ? 'Starting…' : 'Start Task'}
      </button>
    </div>
  );
}
