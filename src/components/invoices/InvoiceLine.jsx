import { Trash2 } from 'lucide-react';
import { formatRupees } from '#shared';
import { cn } from '../../utils/cn.js';
import { SareePhoto } from '../sarees/SareePhoto.jsx';
import { FormField } from '../ui/FormField.jsx';
import { IconButton } from '../ui/IconButton.jsx';
import { MoneyInput } from '../ui/MoneyInput.jsx';
import { QuantityStepper } from '../ui/QuantityStepper.jsx';

export function InvoiceLine({ item, amount, error, isLast, onChange, onRemove }) {
  return (
    <li className={cn('flex flex-col gap-3 rounded-lg py-3', isLast && 'animate-found')}>
      <div className="flex items-start gap-3">
        <SareePhoto photoKey={item.photo_key} />
        <div className="min-w-0 flex-1">
          <p className="font-medium break-words">{item.name}</p>
          <p className="text-sm text-muted">{formatRupees(item.price)} each</p>
        </div>
        <p className="shrink-0 font-semibold">{formatRupees(amount)}</p>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <QuantityStepper label={`Quantity of ${item.name}`} value={item.qty} onChange={(qty) => onChange({ qty })} />
        <div className="flex items-end gap-1">
          <div className="w-36">
            <FormField label="Discount" error={error}>
              {(field) => <MoneyInput {...field} value={item.discount} onChange={(discount) => onChange({ discount: discount ?? 0 })} />}
            </FormField>
          </div>
          <IconButton icon={Trash2} label={`Remove ${item.name}`} tone="text-danger" onClick={onRemove} />
        </div>
      </div>
    </li>
  );
}
