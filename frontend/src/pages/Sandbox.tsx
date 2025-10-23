import { useParams } from 'react-router-dom';
import TaskInput from '@/components/sandbox/TaskInput';
import TerminalView from '@/components/sandbox/Terminal';
import LogViewer from '@/components/sandbox/LogViewer';
import ToolActivity from '@/components/sandbox/ToolActivity';

export default function Sandbox() {
  const { id } = useParams();
  return (
    <div className="container py-6 grid grid-cols-12 gap-4">
      <div className="col-span-12 lg:col-span-3 space-y-4">
        <TaskInput sandboxId={id ?? 'new'} />
        <LogViewer sandboxId={id ?? 'new'} />
      </div>
      <div className="col-span-12 lg:col-span-6">
        <div className="border border-gray-800 rounded h-[600px]">
          <TerminalView sandboxId={id ?? 'new'} />
        </div>
      </div>
      <div className="col-span-12 lg:col-span-3">
        <ToolActivity sandboxId={id ?? 'new'} />
      </div>
    </div>
  );
}
