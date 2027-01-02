import { useState } from 'react';
import { IndianRupee } from 'lucide-react';
import { formatRupees, indianDate, paymentLabel, sumPayments } from '#shared';
import { useSendInvoice } from '../../hooks/useShareInvoice.js';
import { formatDate } from '../../utils/formatDate.js';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { AddPaymentDialog } from './AddPaymentDialog.jsx';

// Shown on the screen only.
export function PaymentsCard({ invoice, settings }) {
  const [open, setOpen] = useState(false);
  const { mutate: send } = useSendInvoice({});
  function onSaved(sale) {
    setOpen(false);
    // The last payment makes the invoice, so now it can go to the customer.
    if (sale.invoice_no && sale.customer.phone && settings.whatsapp_ready && settings.whatsapp_auto) send({ id: sale._id, phone: sale.customer.phone });
  }
  const { payments = [], status, totals } = invoice;
  const isPending = status === 'pending';
  const balance = totals.total - sumPayments(payments);
  if (!isPending && payments.length === 0) return null;
  return (
    <Card title="Payment" className="mb-5 print:hidden">
      {isPending && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-warning-soft p-3 text-warning">
          <p><strong>{formatRupees(balance)} still to pay.</strong> The invoice is generated when the full amount is paid.</p>
          <Button icon={IndianRupee} onClick={() => setOpen(true)}>Add payment</Button>
        </div>
      )}
      <ul className="divide-y divide-line">
        {payments.map((payment, index) => (
          <li key={payment.id ?? index} className="flex justify-between gap-3 py-2">
            <span>
              {paymentLabel(payment.method)}, {formatDate(payment.date ?? indianDate(payment.at))}
              {payment.received_by && <span className="text-muted">, received by {payment.received_by}</span>}
            </span>
            <span className="font-medium tabular-nums">{formatRupees(payment.amount)}</span>
          </li>
        ))}
      </ul>
      {open && <AddPaymentDialog invoice={invoice} balance={balance} onClose={() => setOpen(false)} onSaved={onSaved} />}
    </Card>
  );
}
