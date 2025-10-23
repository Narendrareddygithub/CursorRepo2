import { useEffect, useRef } from 'react';
import { Terminal as Xterm } from 'xterm';
import 'xterm/css/xterm.css';

export default function Terminal({ logs }: { logs: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const termRef = useRef<Xterm | null>(null);

  useEffect(() => {
    if (ref.current && !termRef.current) {
      const t = new Xterm({ convertEol: true, fontFamily: 'monospace', fontSize: 12 });
      t.open(ref.current);
      termRef.current = t;
    }
  }, []);

  useEffect(() => {
    termRef.current?.clear();
    termRef.current?.writeln(logs);
  }, [logs]);

  return <div className="h-96 border rounded-md" ref={ref} />;
}
