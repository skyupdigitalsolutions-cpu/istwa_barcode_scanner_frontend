import { Check, LoaderCircle } from 'lucide-react';
import { CameraScanner } from '../components/scanner/CameraScanner.jsx';
import { PhoneCodeForm } from '../components/scanner/PhoneCodeForm.jsx';
import { usePhoneCamera } from '../hooks/usePhoneCamera.js';

export function PhoneScannerPage() {
  const { token, problem, scans, scan, connecting, connect } = usePhoneCamera();
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col gap-4 p-4 pb-safe">
      <h1 className="border-b-4 border-double border-zari pb-3 text-xl font-semibold">ISTWA scanner</h1>
      {!token && <PhoneCodeForm problem={problem} connecting={connecting} onConnect={connect} />}
      {token && (
        <>
          <CameraScanner onScan={scan} lastName={scans.find((item) => !item.sending)?.name} />
          <section>
            <h2 className="mb-2 font-medium">Sent to the computer ({scans.filter((item) => !item.sending).length})</h2>
            {scans.length === 0 && <p className="text-muted">Scan a saree sticker to start.</p>}
            <ul className="divide-y divide-line">
              {scans.map(({ id, name, sending }) => (
                <li key={id} className="flex items-center gap-2 py-2">{sending ? <LoaderCircle aria-label="Sending" className="size-5 shrink-0 animate-spin text-muted" /> : <Check aria-hidden className="size-5 shrink-0 text-success" />}<span className="break-words">{name}</span></li>
              ))}
            </ul>
          </section>
        </>
      )}
    </main>
  );
}
