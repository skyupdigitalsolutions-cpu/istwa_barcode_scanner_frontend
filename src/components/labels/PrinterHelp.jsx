import { Printer } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';

const STEPS = [
  'Connect the sticker printer by USB or Wi-Fi and install its driver, like any other printer.',
  'In Windows printer settings, set the paper to the same size as your stickers.',
  'Click Print test sticker and choose the sticker printer in the print window.',
  'Set scale to 100% and margins to none. The browser usually remembers these choices.',
];

export function PrinterHelp({ size, loading, onTest }) {
  return (
    <Card title="Connect sticker printer">
      <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm text-muted">
        {STEPS.map((step) => <li key={step}>{step}</li>)}
      </ol>
      <p className="mt-3 text-sm">Sticker size now: <strong>{size}</strong></p>
      <Button variant="secondary" icon={Printer} loading={loading} onClick={onTest} className="mt-3 w-full">Print test sticker</Button>
    </Card>
  );
}
