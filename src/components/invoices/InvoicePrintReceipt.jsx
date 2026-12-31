import { documentTitle, formatRupees, isWithGst, lineTitle } from '#shared';
import { amountInWords } from '../../utils/amountInWords.js';
import { InvoiceTotals } from './InvoiceTotals.jsx';
import { MixedRate } from './MixedRate.jsx';
import { BillNumber, CancelledNote, CustomerDetails, PaymentNote, ShopDetails } from './InvoiceParts.jsx';

export function InvoicePrintReceipt({ invoice }) {
  const isInterState = invoice.supply_state_code !== invoice.shop.state_code;
  return (
    <article className="page-invoice-receipt mx-auto w-full max-w-sm bg-white text-sm text-black print:mx-0 print:w-receipt print:box-decoration-clone print:p-receipt-margin print:text-xs">
      <CancelledNote invoice={invoice} />
      <h2 className="mb-2 text-center text-base font-bold">{documentTitle(invoice)}</h2>
      <ShopDetails shop={invoice.shop} />
      <div className="my-2 border-y border-dashed border-black py-2">
        <BillNumber invoice={invoice} />
        <CustomerDetails customer={invoice.customer} />
      </div>
      <ul className="flex flex-col gap-2">
        {invoice.lines.map((line, index) => (
          <li key={line.barcode ?? index} className="break-inside-avoid">
            <p className="font-medium">{lineTitle(line)}</p>
            <p className="flex justify-between gap-2">
              <span>{line.qty} pcs × {formatRupees(line.price)}</span>
              <span>{formatRupees(line.amount)}</span>
            </p>
            {line.discount > 0 && <p>Discount: {formatRupees(line.discount)}</p>}
            <p>{line.hsn ? `HSN ${line.hsn}` : !line.manual && line.barcode}<MixedRate line={line} lines={invoice.lines} /></p>
          </li>
        ))}
      </ul>
      <div className="mt-3 break-inside-avoid border-t border-dashed border-black pt-2">
        <InvoiceTotals lines={invoice.lines} totals={invoice.totals} isInterState={isInterState} gstAdded={invoice.gst_added} withGst={isWithGst(invoice)} />
        <p className="mt-2">{amountInWords(invoice.totals.total)}</p>
        {isWithGst(invoice) && <p className="mt-1">{!invoice.gst_added && 'Prices include GST. '}Tax payable on reverse charge: No</p>}
        <PaymentNote invoice={invoice} />
        <p className="mt-8 text-right">Authorised signature</p>
      </div>
    </article>
  );
}
