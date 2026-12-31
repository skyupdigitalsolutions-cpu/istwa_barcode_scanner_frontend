import { ScanBarcode } from 'lucide-react';
import { useToast } from '../../context/ToastContext.jsx';
import { Card } from '../ui/Card.jsx';
import { EmptyState } from '../ui/EmptyState.jsx';
import { InvoiceLine } from './InvoiceLine.jsx';

export function InvoiceLines({ draft, lines, errors, dispatch, onEdit }) {
  const toast = useToast();
  if (draft.items.length === 0) {
    return (
      <div>
        <EmptyState icon={ScanBarcode} message="Scan a saree sticker, or add an item by hand, to start the bill." />
        {errors.items && <p role="alert" className="mt-2 text-sm text-danger">{errors.items}</p>}
      </div>
    );
  }
  return (
    <Card title={`Items (${draft.items.length})`}>
      <ul className="divide-y divide-line">
        {draft.items.map((item, index) => {
          const isLast = draft.last?.barcode === item.barcode;
          return (
            <InvoiceLine key={isLast ? draft.last.at : item.barcode} item={item} isLast={isLast}
              amount={lines[index].amount} error={errors[`items.${index}.discount`]}
              onChange={(values) => dispatch({ type: 'change', barcode: item.barcode, values })}
              onEdit={() => onEdit(item)}
              onRemove={() => {
                dispatch({ type: 'remove', barcode: item.barcode });
                toast.success(`${item.name} removed`);
              }} />
          );
        })}
      </ul>
    </Card>
  );
}
