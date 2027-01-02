import { Pencil, Trash2 } from 'lucide-react';
import { formatRupees } from '#shared';
import { cn } from '../../utils/cn.js';
import { isCounted, isTooMany } from '../../utils/stock.js';
import { SareePhoto } from '../sarees/SareePhoto.jsx';
import { DiscountField } from './DiscountField.jsx';
import { IconButton } from '../ui/IconButton.jsx';
import { QuantityStepper } from '../ui/QuantityStepper.jsx';

export function InvoiceLine({ item, amount, error, isLast, onChange, onEdit, onRemove }) {
  const tooMany = isTooMany(item);
  return (
    <li className={cn('flex flex-col gap-3 rounded-lg py-3', isLast && 'animate-found')}>
      <div className="flex items-start gap-3">
        <SareePhoto photoKey={item.photo_key} />
        <div className="min-w-0 flex-1">
          <p className="font-medium break-words">{item.name}</p>
          <p className="text-sm text-muted">{formatRupees(item.price)} each</p>
          {isCounted(item) && (
            <p role={tooMany ? 'alert' : undefined} className={cn('text-sm', tooMany ? 'font-medium text-danger' : 'text-muted')}>
              {tooMany ? `Only ${item.stock} in stock` : `${item.stock} in stock${item.qty === item.stock ? ', all in this bill' : ''}`}
            </p>
          )}
        </div>
        <p className="shrink-0 font-semibold">{formatRupees(amount)}</p>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <QuantityStepper label={`Quantity of ${item.name}`} value={item.qty} max={Math.max(1, item.stock ?? 999)} invalid={tooMany} onChange={(qty) => onChange({ qty })} />
        <div className="flex items-end gap-1">
          <DiscountField item={item} error={error} onChange={onChange} />
          {item.manual && <IconButton icon={Pencil} label={`Change ${item.name}`} onClick={onEdit} />}
          <IconButton icon={Trash2} label={`Remove ${item.name}`} tone="text-danger" onClick={onRemove} />
        </div>
      </div>
    </li>
  );
}
