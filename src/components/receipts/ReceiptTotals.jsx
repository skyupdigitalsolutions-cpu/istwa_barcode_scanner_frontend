import { CircleCheck, TriangleAlert } from 'lucide-react';
import { useWatch } from 'react-hook-form';
import { formatRupees } from '#shared';
import { checkTotals } from '../../utils/receiptForm.js';

export function ReceiptTotals({ receipt }) {
  const { pieces, amount, problems, isChecked } = checkTotals(useWatch({ name: 'rows' }), receipt);
  return (
    <div className="flex flex-col gap-2">
      <p className="text-lg font-semibold">{pieces} pieces, {formatRupees(amount)}</p>
      {problems.map((problem) => (
        <p key={problem} role="alert" className="flex items-start gap-2 rounded-lg bg-warning-soft p-3 text-sm text-warning">
          <TriangleAlert aria-hidden className="size-5 shrink-0" />{problem} Please check the rows.
        </p>
      ))}
      {isChecked && problems.length === 0 && (
        <p className="flex items-center gap-2 text-sm text-success"><CircleCheck aria-hidden className="size-5 shrink-0" />Same as the total on the receipt</p>
      )}
    </div>
  );
}
