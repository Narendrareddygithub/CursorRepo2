import { useLoadToolLibrary } from '@/hooks/useToolLibrary';
import ToolCard from './ToolCard';

export default function ToolLibrary() {
  const { data, isLoading } = useLoadToolLibrary();

  if (isLoading) return <div>Loading tools...</div>;
  const tools = data ?? [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {tools.map((t: any) => (
        <ToolCard key={t.id} tool={t} onTest={() => {}} />
      ))}
    </div>
  );
}
