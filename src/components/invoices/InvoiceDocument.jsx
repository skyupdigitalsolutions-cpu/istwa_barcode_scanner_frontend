import { cn } from '../../utils/cn.js';
import { InvoicePrintA4 } from './InvoicePrintA4.jsx';
import { InvoicePrintReceipt } from './InvoicePrintReceipt.jsx';

// The same bill for the preview, the invoice page and the printer. A phone screen always shows the narrow layout.
export function InvoiceDocument({ invoice, paper }) {
  const isA4 = paper === 'a4';
  return (
    <>
      {isA4 && <div className="hidden md:block print:block"><InvoicePrintA4 invoice={invoice} /></div>}
      <div className={cn(isA4 && 'md:hidden print:hidden')}><InvoicePrintReceipt invoice={invoice} /></div>
    </>
  );
}
