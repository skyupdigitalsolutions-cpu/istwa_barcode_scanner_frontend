import { useState } from 'react';
import { Camera, ScanBarcode } from 'lucide-react';
import { completeBarcode } from '../../utils/completeBarcode.js';
import { useScannerKeys } from '../../hooks/useScannerKeys.js';
import { Button } from '../ui/Button.jsx';
import { Input } from '../ui/Input.jsx';

export function ScanInput({ onScan, onOpenCamera }) {
  const [code, setCode] = useState('');
  useScannerKeys(onScan);

  function submit(event) {
    event.preventDefault();
    if (code.trim()) onScan(completeBarcode(code));
    setCode('');
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <form onSubmit={submit} className="flex flex-1 gap-2">
        <div className="relative flex-1">
          <ScanBarcode aria-hidden className="absolute inset-y-0 left-3 my-auto size-5 text-brand-600" />
          <Input autoFocus autoCapitalize="characters" autoCorrect="off" spellCheck={false} maxLength={40} value={code} onChange={(event) => setCode(event.target.value)}
            placeholder="Scan or type barcode, like SIL-001" aria-label="Barcode" className="pl-10" />
        </div>
        <Button type="submit" variant="secondary">Add</Button>
      </form>
      <Button icon={Camera} onClick={onOpenCamera}>Scan with camera</Button>
    </div>
  );
}
