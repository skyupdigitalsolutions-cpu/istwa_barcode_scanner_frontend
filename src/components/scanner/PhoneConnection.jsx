import { useState } from 'react';
import { Smartphone, Unplug } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { PhoneDialog } from './PhoneDialog.jsx';

// Only on tablets and computers: a phone can scan by itself.
export function PhoneConnection({ phone }) {
  const [open, setOpen] = useState(false);
  if (phone.connected) {
    return (
      <div className="hidden w-full items-center justify-between gap-3 rounded-lg bg-success-soft px-4 py-2 text-success md:flex">
        <p role="status" className="flex items-center gap-2 font-medium"><Smartphone aria-hidden className="size-5" /> Phone connected as scanner</p>
        <Button variant="secondary" icon={Unplug} onClick={() => { phone.stop(); setOpen(false); }}>Disconnect</Button>
      </div>
    );
  }
  return (
    <div className="hidden md:block">
      <Button variant="secondary" icon={Smartphone} onClick={() => setOpen(true)}>Use phone as scanner</Button>
      {open && <PhoneDialog onPaired={phone.start} onClose={() => setOpen(false)} />}
    </div>
  );
}
