import { formatRupees, stateName } from '#shared';
import { amountInWords } from '../../utils/amountInWords.js';
import { formatDateTime } from '../../utils/formatDate.js';
import { formatPercent } from '../../utils/numbers.js';
import { InvoiceTotals } from './InvoiceTotals.jsx';
import { CancelledNote, CustomerDetails, ShopDetails } from './InvoiceParts.jsx';

const HEADINGS = ['#', 'Item', 'HSN', 'Qty', 'Price', 'Discount', 'Taxable', 'GST', 'Amount'];

function Row({ line, index }) {
  return (
    <tr className="break-inside-avoid border-b border-line align-top *:px-1.5 *:py-2">
      <td>{index + 1}</td>
      <td className="font-medium">{line.name}</td>
      <td>{line.hsn}</td>
      <td className="text-right">{line.qty} pcs</td>
      <td className="text-right">{formatRupees(line.price)}</td>
      <td className="text-right">{line.discount ? formatRupees(line.discount) : '–'}</td>
      <td className="text-right">{formatRupees(line.taxable)}</td>
      <td className="text-right">{formatRupees(line.cgst + line.sgst + line.igst)}<br />{formatPercent(line.gst_bp)}</td>
      <td className="text-right font-medium">{formatRupees(line.amount)}</td>
    </tr>
  );
}

export function InvoicePrintA4({ invoice }) {
  const isInterState = invoice.supply_state_code !== invoice.shop.state_code;
  return (
    <article className="page-invoice-a4 bg-white text-sm text-black">
      <CancelledNote invoice={invoice} />
      <h2 className="mb-3 border-b-4 border-double border-zari pb-2 text-center text-xl font-bold">Tax Invoice</h2>
      <div className="mb-4 grid grid-cols-2 gap-6">
        <ShopDetails shop={invoice.shop} />
        <div className="text-right">
          <p className="text-base font-bold">{invoice.invoice_no}</p>
          <p>{formatDateTime(invoice.created_at)}</p>
          {invoice.replaces_no && <p>Replaces invoice {invoice.replaces_no}</p>}
          <p>Place of supply: {stateName(invoice.supply_state_code)} ({invoice.supply_state_code})</p>
        </div>
      </div>
      <div className="mb-4">
        <h3 className="text-xs font-semibold text-muted">Bill to</h3>
        <CustomerDetails customer={invoice.customer} />
      </div>
      <table className="w-full text-xs">
        <thead>
          <tr className="border-y border-black *:px-1.5 *:py-2">
            {HEADINGS.map((heading, index) => (
              <th key={heading} scope="col" className={index > 2 ? 'text-right' : 'text-left'}>{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody>{invoice.lines.map((line, index) => <Row key={line.barcode} line={line} index={index} />)}</tbody>
      </table>
      <div className="mt-4 grid break-inside-avoid grid-cols-2 gap-8">
        <div>
          <p className="font-semibold">{amountInWords(invoice.totals.total)}</p>
          <p className="mt-2">Prices include GST. Tax payable on reverse charge: No</p>
        </div>
        <div>
          <InvoiceTotals totals={invoice.totals} isInterState={isInterState} />
          <p className="mt-16 text-right">For {invoice.shop.name}<br />Authorised signature</p>
        </div>
      </div>
    </article>
  );
}
