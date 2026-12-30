import { formatRupees, stateName } from '#shared';
import { amountInWords } from '../../utils/amountInWords.js';
import { formatDateTime } from '../../utils/formatDate.js';
import { formatPercent } from '../../utils/numbers.js';
import { InvoiceTotals } from './InvoiceTotals.jsx';
import { CancelledNote, CustomerDetails, ShopDetails } from './InvoiceParts.jsx';

export function InvoicePrintReceipt({ invoice }) {
  const isInterState = invoice.supply_state_code !== invoice.shop.state_code;
  return (
    <article className="page-invoice-receipt mx-auto w-full max-w-sm bg-white text-sm text-black print:mx-0 print:w-receipt print:text-xs">
      <CancelledNote invoice={invoice} />
      <h2 className="mb-2 text-center text-base font-bold">Tax Invoice</h2>
      <ShopDetails shop={invoice.shop} />
      <div className="my-2 border-y border-dashed border-black py-2">
        <p className="font-bold">{invoice.invoice_no}</p>
        <p>{formatDateTime(invoice.created_at)}</p>
        {invoice.replaces_no && <p>Replaces invoice {invoice.replaces_no}</p>}
        <CustomerDetails customer={invoice.customer} />
        <p>Place of supply: {stateName(invoice.supply_state_code)} ({invoice.supply_state_code})</p>
      </div>
      <ul className="flex flex-col gap-2">
        {invoice.lines.map((line) => (
          <li key={line.barcode} className="break-inside-avoid">
            <p className="font-medium">{line.name}</p>
            <p className="flex justify-between gap-2">
              <span>{line.qty} pcs × {formatRupees(line.price)}</span>
              <span>{formatRupees(line.amount)}</span>
            </p>
            {line.discount > 0 && <p>Discount: {formatRupees(line.discount)}</p>}
            <p>HSN {line.hsn}, taxable {formatRupees(line.taxable)}, GST {formatPercent(line.gst_bp)} {formatRupees(line.cgst + line.sgst + line.igst)}</p>
          </li>
        ))}
      </ul>
      <div className="mt-3 break-inside-avoid border-t border-dashed border-black pt-2">
        <InvoiceTotals totals={invoice.totals} isInterState={isInterState} />
        <p className="mt-2">{amountInWords(invoice.totals.total)}</p>
        <p className="mt-1">Prices include GST. Tax payable on reverse charge: No</p>
        <p className="mt-8 text-right">Authorised signature</p>
      </div>
    </article>
  );
}
