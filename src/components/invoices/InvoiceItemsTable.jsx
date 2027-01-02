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

// Very light and behind the text, in the middle of the rows: "top-9" is the height of the headings.
function Watermark() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-9 bottom-0 flex items-center justify-center opacity-8">
      <img src="/istwa-mark.svg" alt="" className="h-39 max-w-none break-inside-avoid" />
    </div>
  );
}

// Empty rows keep a short bill in the same form as a long one.
export function InvoiceItemsTable({ lines }) {
  const rows = [...lines, ...Array.from({ length: Math.max(0, ROWS - lines.length) }, () => null)];
  return (
    <div className="relative">
      <Watermark />
      <table className="relative w-full border-collapse border-b border-muted tabular-nums">
        <thead>
          <tr className={`${CELLS} print-colour bg-invoice-maroon text-invoice-label text-white`}>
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
            <tr key={index} className={`${CELLS} break-inside-avoid align-top`}>
              {line ? <ItemRow line={line} index={index} lines={lines} /> : <td colSpan={6}>&nbsp;</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
