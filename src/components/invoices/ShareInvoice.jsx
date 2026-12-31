import { useState } from 'react';
import { Download, MessageCircle } from 'lucide-react';
import { invoicePdfUrl } from '../../api/invoices.api.js';
import { Button } from '../ui/Button.jsx';
import { buttonStyles } from '../ui/buttonStyles.js';
import { WhatsappDialog } from './WhatsappDialog.jsx';

// Only an active invoice can be given to the customer.
export function ShareInvoice({ invoice, isWhatsappReady }) {
  const [open, setOpen] = useState(false);
  if (!invoice.invoice_no || invoice.status === 'cancelled') return null;
  return (
    <>
      <a href={invoicePdfUrl(invoice._id)} download className={buttonStyles('secondary')}><Download aria-hidden className="size-5" /> Download PDF</a>
      <Button variant="secondary" icon={MessageCircle} onClick={() => setOpen(true)}>Send on WhatsApp</Button>
      {open && <WhatsappDialog invoice={invoice} isReady={isWhatsappReady} onClose={() => setOpen(false)} />}
    </>
  );
}
