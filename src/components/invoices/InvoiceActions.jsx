import { useState } from 'react';
import { ArrowRight, Ban, ListRestart, UserPen } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Button } from '../ui/Button.jsx';
import { ButtonLink } from '../ui/ButtonLink.jsx';
import { CancelInvoiceDialog } from './CancelInvoiceDialog.jsx';
import { CorrectItemsDialog } from './CorrectItemsDialog.jsx';
import { EditCustomerDialog } from './EditCustomerDialog.jsx';

const dialogs = { customer: EditCustomerDialog, items: CorrectItemsDialog, cancel: CancelInvoiceDialog };

// What the owner can do with an invoice that already exists.
export function InvoiceActions({ invoice }) {
  const { isOwner } = useAuth();
  const [open, setOpen] = useState(null);
  const Dialog = dialogs[open];

  if (invoice.replaced_by_id) {
    return <ButtonLink to={`/invoices/${invoice.replaced_by_id}`} variant="secondary" icon={ArrowRight}>Open corrected bill</ButtonLink>;
  }
  if (!isOwner || invoice.status === 'cancelled') return null;
  return (
    <>
      <Button variant="secondary" icon={UserPen} onClick={() => setOpen('customer')}>Edit customer</Button>
      <Button variant="secondary" icon={ListRestart} onClick={() => setOpen('items')}>Correct bill</Button>
      <Button variant="secondary" icon={Ban} onClick={() => setOpen('cancel')}>{invoice.invoice_no ? 'Cancel invoice' : 'Cancel sale'}</Button>
      {Dialog && <Dialog invoice={invoice} onClose={() => setOpen(null)} />}
    </>
  );
}
