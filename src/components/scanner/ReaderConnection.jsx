import { useState } from 'react';
import { ScanBarcode } from 'lucide-react';
import { useScannerKeys } from '../../hooks/useScannerKeys.js';
import { Button } from '../ui/Button.jsx';
import { ReaderDialog } from './ReaderDialog.jsx';

// The reader always works on this page. The button is for connecting and testing it.
export function ReaderConnection({ onScan, onOther }) {
  const [open, setOpen] = useState(false);
  const [works, setWorks] = useState(false);
  useScannerKeys((code) => {
    setWorks(true);
    onScan(code);
  }, { enabled: !open, onOther });
  return (
    <div className="hidden md:block">
      <Button variant="secondary" icon={ScanBarcode} onClick={() => setOpen(true)}>{works ? 'Barcode reader is working' : 'Connect barcode reader'}</Button>
      {open && <ReaderDialog onWorks={() => setWorks(true)} onClose={() => setOpen(false)} />}
    </div>
  );
}
