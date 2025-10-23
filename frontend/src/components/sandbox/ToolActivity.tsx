type Props = { sandboxId: string };

export default function ToolActivity({ sandboxId }: Props) {
  return (
    <div className="p-4 border border-gray-800 rounded space-y-2">
      <h3 className="font-semibold">Tool Activity</h3>
      <div className="text-xs text-gray-400">Tool creation and usage will appear here.</div>
    </div>
  );
}
