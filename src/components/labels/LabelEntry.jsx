import { Trash2 } from 'lucide-react';
import { MAX_LABELS } from '#shared';
import { SareeSummary } from '../sarees/SareeSummary.jsx';
import { IconButton } from '../ui/IconButton.jsx';
import { QuantityStepper } from '../ui/QuantityStepper.jsx';

export function LabelEntry({ entry, onCount, onRemove }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3">
      <SareeSummary saree={entry.saree} />
      <div className="flex items-center gap-1">
        <QuantityStepper label={`Stickers for ${entry.saree.name}`} value={entry.count} max={MAX_LABELS} onChange={onCount} />
        <IconButton icon={Trash2} label={`Remove ${entry.saree.name}`} tone="text-danger" onClick={onRemove} />
      </div>
    </li>
  );
}
