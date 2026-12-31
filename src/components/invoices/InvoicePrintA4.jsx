import { billName, formatRupees, stateName } from '#shared';
import { formatShortDate } from '../../utils/formatDate.js';
import { invoiceTotalRows } from '../../utils/invoiceTotalRows.js';
import { InvoiceItemsTable } from './InvoiceItemsTable.jsx';
import { CancelledNote, CustomerDetails, documentTitle, PaymentNote, ShopLogo } from './InvoiceParts.jsx';

const BAND = 'print-colour bg-brand-700 font-bold text-white';

function Header({ invoice }) {
  const { shop } = invoice;
  return (
    <>
      <header className="flex items-start justify-between gap-6 pb-2">
        <ShopLogo shop={shop} wide className="h-20" />
        <div className="max-w-64 text-right font-semibold text-brand-700">
          <p className="text-base font-bold uppercase">{documentTitle(invoice)}</p>
          <p className="whitespace-pre-line">{shop.address}</p>
        </div>
      </header>
      <p className={`${BAND} px-1 py-1`}>GST No: {shop.gstin}</p>
    </>
  );
}

function BillFacts({ invoice, isInterState }) {
  const facts = [
    [invoice.invoice_no ? 'Invoice No:' : 'Sale No:', billName(invoice)],
    ['Invoice Date:', formatShortDate(invoice.issued_at ?? invoice.created_at)],
    ...(isInterState ? [['Place of supply:', `${stateName(invoice.supply_state_code)} (${invoice.supply_state_code})`]] : []),
    ...(invoice.replaces_no ? [['Replaces:', invoice.replaces_no]] : []),
  ];
  return (
    <dl className="flex flex-col gap-1.5">
      {facts.map(([name, value]) => <div key={name} className="flex justify-end gap-3"><dt className="font-bold">{name}</dt><dd className="min-w-32 text-right">{value}</dd></div>)}
    </dl>
  );
}

function Totals({ invoice, isInterState }) {
  const rows = invoiceTotalRows({ lines: invoice.lines, totals: invoice.totals, isInterState, gstAdded: invoice.gst_added });
  return (
    <div className="break-inside-avoid">
      <div className="grid grid-cols-2 items-center gap-4 py-2">
        <div className="px-1">
          <p className="font-bold text-brand-700">Thank you for shopping with {invoice.shop.name}!</p>
          <PaymentNote invoice={invoice} />
        </div>
        <dl className="flex flex-col gap-1.5 px-3 tabular-nums">
          {rows.map(([label, value]) => <div key={label} className="flex justify-end gap-3"><dt className="font-semibold">{label}</dt><dd className="w-28 text-right">{formatRupees(value)}</dd></div>)}
        </dl>
      </div>
      <p className={`${BAND} flex justify-end gap-3 px-3 py-1.5 tabular-nums`}><span>{invoice.invoice_no ? 'TOTAL INVOICE VALUE' : 'TOTAL'}</span><span className="min-w-28 text-right">{formatRupees(invoice.totals.total)}</span></p>
    </div>
  );
}

function Contact({ shop }) {
  const items = [['Mobile', shop.phone], ['Website', shop.website], ['Email', shop.email]].filter(([, value]) => value);
  if (items.length === 0) return null;
  return (
    <dl className={`${BAND} mx-auto mt-6 flex w-4/5 justify-around gap-4 px-4 py-2 text-center`}>
      {items.map(([name, value]) => <div key={name}><dt className="uppercase">{name}</dt><dd className="break-words">{value}</dd></div>)}
    </dl>
  );
}

export function InvoicePrintA4({ invoice }) {
  const isInterState = invoice.supply_state_code !== invoice.shop.state_code;
  return (
    <article className="page-invoice-a4 bg-white px-0.5 text-sm text-black">
      <CancelledNote invoice={invoice} />
      <Header invoice={invoice} />
      <div className="flex justify-between gap-6 px-1 pt-2 pb-6">
        <div><h3 className="mb-1 font-bold">BILL TO</h3><CustomerDetails customer={invoice.customer} /></div>
        <BillFacts invoice={invoice} isInterState={isInterState} />
      </div>
      <InvoiceItemsTable lines={invoice.lines} />
      <Totals invoice={invoice} isInterState={isInterState} />
      <footer className="mt-3 break-inside-avoid border-t border-line pt-3">
        <div className="text-right font-bold"><p>For {invoice.shop.name}</p><p className="mt-12">Authorized Signatory</p></div>
        <Contact shop={invoice.shop} />
      </footer>
    </article>
  );
}
