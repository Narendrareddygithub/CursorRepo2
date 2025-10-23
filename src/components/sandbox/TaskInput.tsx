import { useState } from 'react';
import Button from '@/components/ui/Button';

export default function TaskInput({ onStart }: { onStart: (text: string) => void }) {
  const [text, setText] = useState('Scrape product prices from Amazon and save to CSV');
  return (
    <div className="space-y-2">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full h-32 p-3 border rounded-md"
      />
      <Button onClick={() => onStart(text)}>Start Task</Button>
    </div>
  );
}
