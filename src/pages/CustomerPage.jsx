import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router';
import { formatRupees } from '#shared';
import { CustomerDialog } from '../components/customers/CustomerDialog.jsx';
import { WhatsappChoice } from '../components/customers/WhatsappChoice.jsx';
import { FollowUpCard } from '../components/customers/FollowUpCard.jsx';
import { InvoiceList } from '../components/invoices/InvoiceList.jsx';
import { CustomerDetails } from '../components/invoices/InvoiceParts.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { QueryView } from '../components/ui/QueryView.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCustomer, useRemoveCustomer } from '../hooks/useCustomers.js';

function Money({ customer }) {
  const facts = [['Bills', customer.bills], ['Bought for', formatRupees(customer.total)], ['Still to pay', formatRupees(customer.pending)]];
  return (
    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {facts.map(([name, value]) => <div key={name}><dt className="text-sm text-muted">{name}</dt><dd className="text-lg font-semibold break-words">{value}</dd></div>)}
    </dl>
  );
}

function CustomerView({ customer }) {
  const { isOwner } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(null);
  const close = () => setOpen(null);
  const remove = useRemoveCustomer({ onRemoved: () => navigate('/customers', { replace: true }) });
  const { latest_bills: bills } = customer;
  return (
    <>
      <PageHeader title={customer.name ?? customer.phone}>
        <Button variant="secondary" icon={Pencil} onClick={() => setOpen('edit')}>Edit</Button>
        {isOwner && <Button variant="secondary" icon={Trash2} onClick={() => setOpen('remove')}>Delete</Button>}
      </PageHeader>
      <div className="mb-5 grid items-start gap-5 md:grid-cols-2">
        <Card title="Details"><CustomerDetails customer={customer} /></Card>
        <Card title="Buying"><Money customer={customer} /></Card>
      </div>
      <div className="mb-5"><WhatsappChoice customer={customer} /></div>
      <FollowUpCard filter={{ customer: customer._id }} owner={{ customer_id: customer._id }} />
      <h2 className="mb-3 text-lg font-semibold">Bills</h2>
      {bills.length > 0 ? <InvoiceList rows={bills} /> : <p className="text-muted">No bills yet.</p>}
      {open === 'edit' && <CustomerDialog customer={customer} onClose={close} />}
      {open === 'remove' && (
        <ConfirmDialog title="Delete this customer?" action="Delete customer" loading={remove.isPending} onConfirm={() => remove.mutate(customer._id)} onClose={close}>
          <p>The saved details and follow-ups move to the recycle bin, and the owner can restore them there. The bills stay in Invoices.</p>
        </ConfirmDialog>
      )}
    </>
  );
}

export function CustomerPage() {
  const { id } = useParams();
  const customer = useCustomer(id);
  return <QueryView query={customer}>{(data) => <CustomerView key={id} customer={data} />}</QueryView>;
}
