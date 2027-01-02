import { Globe, Mail, Phone } from 'lucide-react';
import { amountInWords, billName, closingLines, documentTitle, isWithGst, formatRupees, invoiceTotalRows, stateName } from '#shared';
import { useSettings } from '../../hooks/useSettings.js';
import { formatShortDate } from '../../utils/formatDate.js';
import { InvoiceItemsTable } from './InvoiceItemsTable.jsx';
import { CancelledNote, PaymentNote } from './InvoiceParts.jsx';

const LINE = 'print-colour h-0.5 bg-invoice-maroon';
const BAND = 'print-colour bg-invoice-maroon font-bold text-white';

function Header({ invoice }) {
  const { shop } = invoice;
  return (
    <>
      <header className="flex items-start justify-between gap-6 pb-3">
        <img src="/istwa-invoice-logo.svg" alt="ISTWA" className="h-22" />
        <div className="max-w-64 text-right text-invoice-maroon">
          <p className="text-invoice-title font-bold uppercase">{documentTitle(invoice)}</p>
          <p className="whitespace-pre-line">{shop.address}</p>
          <p className="mt-1 text-invoice-gstin font-bold">GST No: {shop.gstin}</p>
          <p className="text-invoice-gstin font-bold">State Code: {shop.state_code}</p>
        </div>
      </header>
      <div className={LINE} />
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
      {facts.map(([name, value]) => <div key={name} className="flex justify-end gap-3 text-invoice-label font-bold"><dt>{name}</dt><dd className="min-w-32 text-right">{value}</dd></div>)}
    </dl>
  );
}

function Customer({ customer }) {
  const { name, phone, gstin, address, state_code: state } = customer;
  const labelled = [['Phone:', phone], ['GST No:', gstin]].filter(([, value]) => value);
  return (
    <div>
      <h3 className="mb-1 text-invoice-label font-bold">BILL TO</h3>
      <p>{name || (!phone && 'Walk-in customer')}</p>
      {address && <p className="whitespace-pre-line">{address}</p>}
      {state && <p>{stateName(state)} ({state})</p>}
      {labelled.map(([label, value]) => <p key={label}><span className="text-invoice-label font-bold">{label}</span> {value}</p>)}
    </div>
  );
}

function Totals({ invoice, isInterState }) {
  const rows = invoiceTotalRows({ lines: invoice.lines, totals: invoice.totals, isInterState, gstAdded: invoice.gst_added, withGst: isWithGst(invoice) });
  return (
    <div className="break-inside-avoid">
      <div className="grid grid-cols-2 items-start gap-4 py-2">
        <div className="px-1">
          <PaymentNote invoice={invoice} />
        </div>
        <dl className="flex flex-col gap-1.5 px-3 tabular-nums">
          {rows.map(([label, value]) => <div key={label} className="flex justify-end gap-3"><dt className="text-invoice-label font-bold">{label}</dt><dd className="w-28 text-right">{formatRupees(value)}</dd></div>)}
        </dl>
      </div>
      <p className={`${BAND} flex justify-end gap-3 px-3 py-1.5 text-invoice-total tabular-nums`}><span>{invoice.invoice_no ? 'TOTAL INVOICE VALUE' : 'TOTAL'}</span><span className="min-w-28 text-right">{formatRupees(invoice.totals.total)}</span></p>
      <p className="border-b border-muted px-1 py-2 text-invoice-label"><span className="font-bold">Amount in words:</span> {amountInWords(invoice.totals.total)}</p>
    </div>
  );
}

// Very light, so every number stays easy to read. On paper it is repeated on every page.
function Watermark() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-8 print:fixed">
      <img src="/istwa-mark.svg" alt="" className="h-39 max-w-none" />
    </div>
  );
}

function Closing({ invoice }) {
  const [thanks, note] = closingLines(invoice);
  return (
    <div className="break-inside-avoid pt-8 text-center">
      <p className="text-invoice-label font-bold text-invoice-maroon">{thanks}</p>
      <p className="mt-1">{note}</p>
    </div>
  );
}

function Contact({ shop }) {
  const items = [['Mobile', Phone, shop.phone], ['Email', Mail, shop.email], ['Website', Globe, shop.website]].filter(([, , value]) => value);
  if (items.length === 0) return null;
  return (
    <ul className="flex flex-wrap justify-between gap-x-4 gap-y-1 pt-2 text-invoice-maroon">
      {items.map(([name, Icon, value]) => (
        <li key={name} className="flex min-w-0 items-center gap-2">
          <Icon aria-label={name} className="size-4 shrink-0" /><span className="min-w-0 wrap-anywhere">{value}</span>
        </li>
      ))}
    </ul>
  );
}

export function InvoicePrintA4({ invoice }) {
  const isInterState = invoice.supply_state_code !== invoice.shop.state_code;
  // How to reach the shop today, also on an invoice that is printed again later.
  const { data: current } = useSettings();
  const contact = { phone: current?.phone ?? invoice.shop.phone, website: current?.website ?? invoice.shop.website, email: current?.email ?? invoice.shop.email };
  return (
    <article className="page-invoice-a4 relative flex flex-col bg-white px-0.5 font-invoice text-invoice-body text-black print:min-h-a4-h print:box-decoration-clone print:p-a4-margin">
      <Watermark />
      <CancelledNote invoice={invoice} />
      <Header invoice={invoice} />
      <div className="flex justify-between gap-6 px-1 pt-2 pb-6">
        <Customer customer={invoice.customer} />
        <BillFacts invoice={invoice} isInterState={isInterState} />
      </div>
      <InvoiceItemsTable lines={invoice.lines} />
      <Totals invoice={invoice} isInterState={isInterState} />
      <Closing invoice={invoice} />
      <footer className="mt-auto break-inside-avoid pt-8"><div className={LINE} /><Contact shop={contact} /></footer>
    </article>
  );
}
