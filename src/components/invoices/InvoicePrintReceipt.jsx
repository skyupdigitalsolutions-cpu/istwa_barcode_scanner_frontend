import { amountInWords, closingLines, documentTitle, isWithGst } from '#shared';
import { InvoiceTotals } from './InvoiceTotals.jsx';
import { ReceiptItemsTable } from './ReceiptItemsTable.jsx';
import { BillNumber, CancelledNote, CustomerDetails, PaymentNote, ShopDetails } from './InvoiceParts.jsx';

export function InvoicePrintReceipt({ invoice }) {
  const isInterState = invoice.supply_state_code !== invoice.shop.state_code;
  return (
    <article className="page-invoice-receipt mx-auto w-full max-w-sm bg-white font-invoice text-sm text-black print:mx-0 print:w-receipt print:box-decoration-clone print:p-receipt-margin print:text-xs">
      <CancelledNote invoice={invoice} />
      <h2 className="mb-2 text-center text-base font-bold">{documentTitle(invoice)}</h2>
      <ShopDetails shop={invoice.shop} />
      <div className="my-2 border-y border-dashed border-black py-2">
        <BillNumber invoice={invoice} />
        <CustomerDetails customer={invoice.customer} />
      </div>
      <ReceiptItemsTable lines={invoice.lines} />
      <div className="mt-3 break-inside-avoid border-t border-dashed border-black pt-2">
        <InvoiceTotals lines={invoice.lines} totals={invoice.totals} isInterState={isInterState} gstAdded={invoice.gst_added} withGst={isWithGst(invoice)} />
        <p className="mt-2"><span className="font-bold">Amount in words:</span> {amountInWords(invoice.totals.total)}</p>
        {isWithGst(invoice) && <p className="mt-1">{!invoice.gst_added && 'Prices include GST. '}Tax payable on reverse charge: No</p>}
        <div className="mt-2"><PaymentNote invoice={invoice} /></div>
        <div className="mt-4 text-center">{closingLines(invoice).map((line, index) => <p key={line} className={index === 0 ? 'font-bold' : undefined}>{line}</p>)}</div>
      </div>
    </article>
  );
}
