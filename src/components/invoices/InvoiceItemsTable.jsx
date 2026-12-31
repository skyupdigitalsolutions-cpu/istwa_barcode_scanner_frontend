import { formatRupees, lineTitle } from '#shared';
import { MixedRate } from './MixedRate.jsx';

const ROWS = 6;
const CELLS = '*:px-3 *:py-2';

function ItemRow({ line, index, lines }) {
  return (
    <>
      <td className="text-center">{index + 1}</td>
      <td className="break-words">{lineTitle(line)}<MixedRate line={line} lines={lines} /></td>
      <td className="text-center">{line.hsn ?? '–'}</td>
      <td className="text-center">{line.qty}</td>
      <td className="text-right">{formatRupees(line.price)}</td>
      <td className="text-right">{formatRupees(line.price * line.qty)}</td>
    </>
  );
}

// Empty rows keep a short bill in the same form as a long one.
export function InvoiceItemsTable({ lines }) {
  const rows = [...lines, ...Array.from({ length: Math.max(0, ROWS - lines.length) }, () => null)];
  return (
    <table className="w-full border-collapse border-b border-line tabular-nums">
      <thead>
        <tr className={`${CELLS} print-colour bg-brand-700 text-white`}>
          <th scope="col" className="w-12 text-center">Sl.</th>
          <th scope="col" className="text-left">Description</th>
          <th scope="col" className="w-24 text-center">HSN Code</th>
          <th scope="col" className="w-16 text-center">Qty</th>
          <th scope="col" className="w-28 text-right">Rate</th>
          <th scope="col" className="w-28 text-right">Amount</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((line, index) => (
          <tr key={index} className={`${CELLS} print-colour break-inside-avoid align-top even:bg-brand-50`}>
            {line ? <ItemRow line={line} index={index} lines={lines} /> : <td colSpan={6}>&nbsp;</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
