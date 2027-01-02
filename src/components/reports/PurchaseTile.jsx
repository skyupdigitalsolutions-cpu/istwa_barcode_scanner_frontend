import { PackagePlus } from 'lucide-react';
import { formatRupees } from '#shared';
import { formatDate } from '../../utils/formatDate.js';
import { Button } from '../ui/Button.jsx';
import { StatTile } from './StatTile.jsx';

const pieces = (count) => `${count} ${count === 1 ? 'piece' : 'pieces'}`;

// A purchase counts on the date of the supplier's bill. One that was scanned now, but has an older date, is named here,
// so that it does not look lost.
export function PurchaseTile({ purchases, range, onShow }) {
  const { amount, gst, other_dates: other } = purchases;
  const dates = other && (other.from === other.to ? formatDate(other.from) : `${formatDate(other.from)} to ${formatDate(other.to)}`);
  return (
    <StatTile icon={PackagePlus} label="Purchases (by bill date)" value={formatRupees(amount)}>
      {pieces(purchases.pieces)}{gst > 0 && `, with ${formatRupees(gst)} GST`}
      {other && (
        <span className="mt-2 block rounded-lg bg-warning-soft p-2 text-warning">
          Not counted here: {pieces(other.pieces)} for {formatRupees(other.amount)}, added in these dates from bills dated {dates}.
          <Button variant="secondary" className="mt-2 w-full print:hidden" onClick={() => onShow({ from: other.from < range.from ? other.from : range.from, to: range.to })}>Include them</Button>
        </span>
      )}
    </StatTile>
  );
}
