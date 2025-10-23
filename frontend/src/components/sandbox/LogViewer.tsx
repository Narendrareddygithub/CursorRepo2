type Props = { sandboxId: string };

export default function LogViewer({ sandboxId }: Props) {
  return (
    <div className="p-4 border border-gray-800 rounded space-y-2">
      <h3 className="font-semibold">Logs</h3>
      <div className="text-xs text-gray-400">Realtime logs for sandbox {sandboxId} (coming soon)</div>
    </div>
  );
}
