import { useState } from 'react';
import { CircleCheck, ScanBarcode, TriangleAlert } from 'lucide-react';
import { useScannerKeys } from '../../hooks/useScannerKeys.js';
import { playBeep } from '../../utils/playBeep.js';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';

const STEPS = [
  'USB reader: plug its cable or its small USB receiver into this computer. Windows sets it up by itself.',
  'Bluetooth reader: turn it on and add it in the Bluetooth settings of this computer, like a keyboard.',
  'Now scan any ISTWA sticker with it. The result is shown below.',
];
const HELP = [
  'Open Notepad and scan a sticker. If no code is typed there, the reader is not connected yet.',
  'Set the reader to "USB keyboard" (HID) with the setup page in its box, not to "COM" or "serial".',
  'Print stickers at 100% scale. Very small or unclear bars cannot be read.',
];

function TestResult({ result }) {
  if (result?.code) return <p role="status" className="flex items-center gap-2 rounded-lg bg-success-soft p-4 font-medium text-success"><CircleCheck aria-hidden className="size-5 shrink-0" /> The reader works. It read {result.code}</p>;
  if (result?.other) return <p role="alert" className="flex items-center gap-2 rounded-lg bg-warning-soft p-4 text-warning"><TriangleAlert aria-hidden className="size-5 shrink-0" /><span className="wrap-anywhere">The reader is connected, but it sent &quot;{result.other}&quot;. That is not an ISTWA sticker. Try one of your own stickers.</span></p>;
  return <p role="status" className="flex items-center gap-2 rounded-lg border border-dashed border-field p-4 text-muted"><ScanBarcode aria-hidden className="size-5 shrink-0" /> Waiting for a scan…</p>;
}

// A reader is a keyboard for the computer, so nothing has to be paired here. A test shows that it works.
export function ReaderDialog({ onWorks, onClose }) {
  const [result, setResult] = useState(null);
  useScannerKeys((code) => {
    playBeep(true);
    setResult({ code });
    onWorks();
  }, { onOther: (other) => { playBeep(false); setResult({ other }); } });

  return (
    <Modal title="Connect barcode reader" onClose={onClose}>
      <ol className="mb-4 flex list-decimal flex-col gap-2 pl-5">{STEPS.map((step) => <li key={step}>{step}</li>)}</ol>
      <TestResult result={result} />
      <details className="mt-4 text-sm text-muted">
        <summary className="min-h-11 cursor-pointer py-3 font-medium text-ink">Nothing happens?</summary>
        <ul className="flex list-disc flex-col gap-2 pl-5">{HELP.map((text) => <li key={text}>{text}</li>)}</ul>
      </details>
      <div className="mt-4 flex justify-end"><Button onClick={onClose}>{result?.code ? 'Start billing' : 'Close'}</Button></div>
    </Modal>
  );
}
