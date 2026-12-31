import { Globe, Mail, Phone } from 'lucide-react';
import { billName, documentTitle, isWithGst, formatRupees, invoiceTotalRows, stateName } from '#shared';
import { useSettings } from '../../hooks/useSettings.js';
import { formatShortDate } from '../../utils/formatDate.js';
import { SavedPicture } from '../ui/SavedPicture.jsx';
import { InvoiceItemsTable } from './InvoiceItemsTable.jsx';
import { CancelledNote, CustomerDetails, PaymentNote, ShopLogo } from './InvoiceParts.jsx';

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
      <p className={`${BAND} px-1 py-1 text-right`}>GST No: {shop.gstin}</p>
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
  const rows = invoiceTotalRows({ lines: invoice.lines, totals: invoice.totals, isInterState, gstAdded: invoice.gst_added, withGst: isWithGst(invoice) });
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

// Very light, so every number stays easy to read. On paper it is repeated on every page.
function Watermark({ shop }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-8 print:fixed">
      <ShopLogo shop={shop} className="h-96 max-w-none" />
    </div>
  );
}

function Signature({ shop, current }) {
  return (
    <div className="flex flex-col items-end font-bold">
      <p>For {shop.name}</p>
      <SavedPicture keys={[shop.signature_key, current?.signature_key]} alt="Signature" className="my-1 h-16 max-w-48 object-contain" instead={<div className="h-12" />} />
      <p>Authorized Signatory</p>
    </div>
  );
}

function Contact({ shop }) {
  const items = [['Mobile', Phone, shop.phone], ['Email', Mail, shop.email], ['Website', Globe, shop.website]].filter(([, , value]) => value);
  if (items.length === 0) return null;
  return (
    <ul className={`${BAND} flex flex-wrap justify-around gap-x-4 gap-y-1 px-2 py-2`}>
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
    <article className="page-invoice-a4 relative flex flex-col bg-white px-0.5 text-sm text-black print:min-h-a4-h print:box-decoration-clone print:p-a4-margin">
      <Watermark shop={invoice.shop} />
      <CancelledNote invoice={invoice} />
      <Header invoice={invoice} />
      <div className="flex justify-between gap-6 px-1 pt-2 pb-6">
        <div><h3 className="mb-1 font-bold">BILL TO</h3><CustomerDetails customer={invoice.customer} /></div>
        <BillFacts invoice={invoice} isInterState={isInterState} />
      </div>
      <InvoiceItemsTable lines={invoice.lines} />
      <Totals invoice={invoice} isInterState={isInterState} />
      <div className="mt-3 break-inside-avoid border-t border-line pt-3"><Signature shop={invoice.shop} current={current} /></div>
      <footer className="mt-auto break-inside-avoid pt-6"><Contact shop={contact} /></footer>
    </article>
  );
}
