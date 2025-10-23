export default function ToolActivity({ items }: { items: Array<{ name: string; status: string }> }) {
  return (
    <div className="space-y-2">
      {items.map((it, i) => (
        <div key={i} className="border rounded-md p-2 text-sm">
          <div className="font-medium">{it.name}</div>
          <div className="text-gray-600">{it.status}</div>
        </div>
      ))}
    </div>
  );
}
