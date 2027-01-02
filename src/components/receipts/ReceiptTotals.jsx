import { CircleCheck, TriangleAlert } from 'lucide-react';
import { useWatch } from 'react-hook-form';
import { formatRupees } from '#shared';
import { formatPercent } from '../../utils/numbers.js';
import { checkTotals } from '../../utils/receiptForm.js';

export function ReceiptTotals({ receipt }) {
  const [rows, gstBp] = useWatch({ name: ['rows', 'gst_bp'] });
  const { pieces, amount, gst, problems, isChecked } = checkTotals(rows, receipt, gstBp);
  return (
    <div className="flex flex-col gap-2">
      <p className="text-lg font-semibold">{pieces} pieces, {formatRupees(amount)}{gst > 0 && ' before GST'}</p>
      {gst > 0 && <p>GST {formatPercent(gstBp)}: {formatRupees(gst)}. <strong>Total with GST: {formatRupees(amount + gst)}</strong></p>}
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
