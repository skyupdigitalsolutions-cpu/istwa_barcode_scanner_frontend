import { Button } from '../ui/Button.jsx';

export function CorrectionNote({ replaces, onStop }) {
  if (!replaces) return null;
  return (
    <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-warning-soft p-3 text-warning">
      <p><strong>Correcting {replaces.no}.</strong> It is cancelled only when you generate this bill.</p>
      <Button variant="secondary" onClick={onStop}>Stop correcting</Button>
    </div>
  );
}
