export default function LogViewer({ entries }: { entries: Array<{ level: string; message: string }> }) {
  return (
    <div className="h-96 overflow-auto border rounded-md p-2 text-sm">
      {entries.map((e, i) => (
        <div key={i} className={e.level === 'error' ? 'text-red-600' : e.level === 'warning' ? 'text-yellow-700' : ''}>
          [{e.level.toUpperCase()}] {e.message}
        </div>
      ))}
    </div>
  );
}
