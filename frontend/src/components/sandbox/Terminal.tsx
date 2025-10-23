type Props = { sandboxId: string };

export default function TerminalView({ sandboxId }: Props) {
  return (
    <div className="h-full p-2 text-xs text-gray-400">
      <div>Terminal output for sandbox {sandboxId} (coming soon)</div>
    </div>
  );
}
