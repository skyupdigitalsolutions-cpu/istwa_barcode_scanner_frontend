import { lineTitle } from '#shared';
import { formatShortRupees } from '../../utils/numbers.js';
import { MixedRate } from './MixedRate.jsx';

const CELLS = '*:px-0.5 *:py-1';
// The ₹ sign is in the headings, so the numbers fit on narrow paper.
const plain = (paise) => formatShortRupees(paise).replace('₹', '');

// The same columns as on the A4 invoice, for the 80 mm receipt and for phone screens.
export function ReceiptItemsTable({ lines }) {
  return (
    <table className="w-full border-collapse text-receipt-table tabular-nums sm:text-xs print:text-receipt-table">
      <thead>
        <tr className={`${CELLS} border-b border-black align-bottom`}>
          <th scope="col" className="text-left">Sl.</th>
          <th scope="col" className="w-full text-left">Description</th>
          <th scope="col" className="text-center">HSN</th>
          <th scope="col" className="text-center">Qty</th>
          <th scope="col" className="text-right">Rate (₹)</th>
          <th scope="col" className="text-right">Amount (₹)</th>
        </tr>
      </thead>
      <tbody>
        {lines.map((line, index) => (
          <tr key={index} className={`${CELLS} break-inside-avoid border-b border-dashed border-field align-top last:border-b-0`}>
            <td>{index + 1}</td>
            <td className="wrap-anywhere">{lineTitle(line)}<MixedRate line={line} lines={lines} /></td>
            <td className="text-center">{line.hsn ?? '–'}</td>
            <td className="text-center">{line.qty}</td>
            <td className="text-right">{plain(line.price)}</td>
            <td className="text-right font-medium">{plain(line.price * line.qty)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
