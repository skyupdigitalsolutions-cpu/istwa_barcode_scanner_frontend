import { Printer } from 'lucide-react';
import { Button } from '../ui/Button.jsx';

export function PrintSelectedBar({ count, onPrint, onClear }) {
  if (count === 0) return null;
  return (
    <div role="status" className="bottom-nav sticky z-10 mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-brand-600 bg-surface p-3 shadow-lg md:bottom-4">
      <p className="font-medium">{count} selected</p>
      <div className="flex gap-2">
        <Button variant="secondary" onClick={onClear}>Clear</Button>
        <Button icon={Printer} onClick={onPrint}>Print stickers</Button>
      </div>
    </div>
  );
}
