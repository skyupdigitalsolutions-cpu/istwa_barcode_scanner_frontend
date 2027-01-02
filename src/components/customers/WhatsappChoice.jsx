import { useState } from 'react';
import { MessageCircle, MessageCircleOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCustomerWhatsapp } from '../../hooks/useCustomers.js';
import { formatDateTime } from '../../utils/formatDate.js';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { ConfirmDialog } from '../ui/ConfirmDialog.jsx';

// Shows whether this customer chose STOP on WhatsApp. Only the owner can change it here.
export function WhatsappChoice({ customer }) {
  const { isOwner } = useAuth();
  const [asking, setAsking] = useState(false);
  const save = useCustomerWhatsapp({ onSaved: () => setAsking(false) });
  const choice = customer.whatsapp;
  const stopped = Boolean(choice?.stopped);
  const who = choice?.via === 'shop' ? `Set by ${choice.by_name ?? 'the shop'}` : `The customer answered ${stopped ? 'STOP' : 'START'}`;
  return (
    <Card title="WhatsApp">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge tone={stopped ? 'danger' : 'success'}>{stopped ? 'Stopped' : 'Allowed'}</Badge>
          <p className="mt-2 text-sm text-muted">{choice ? `${who} on ${formatDateTime(choice.at)}.` : 'Invoices can be sent to this customer.'}</p>
        </div>
        {isOwner && <Button variant="secondary" icon={stopped ? MessageCircle : MessageCircleOff} onClick={() => setAsking(true)}>{stopped ? 'Allow again' : 'Stop messages'}</Button>}
      </div>
      {asking && (
        <ConfirmDialog title={stopped ? 'Allow WhatsApp messages again?' : 'Stop WhatsApp messages?'} action={stopped ? 'Allow again' : 'Stop messages'} loading={save.isPending}
          onConfirm={() => save.mutate({ id: customer._id, stopped: !stopped })} onClose={() => setAsking(false)}>
          <p>{stopped ? 'Do this only if the customer asked you to send invoices on WhatsApp again.' : 'Invoices are no longer sent to this customer on WhatsApp. You can still print them or download the PDF.'}</p>
        </ConfirmDialog>
      )}
    </Card>
  );
}
