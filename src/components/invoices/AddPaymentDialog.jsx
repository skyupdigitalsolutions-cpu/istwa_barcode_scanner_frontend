import { useState } from 'react';
import { addPaymentSchema, formatRupees } from '#shared';
import { createPaymentRow } from '../../hooks/invoiceDraft.js';
import { useAddPayment } from '../../hooks/useInvoices.js';
import { createId } from '../../utils/createId.js';
import { toPayment } from '../../utils/paymentRules.js';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';
import { PaymentRow } from './PaymentRow.jsx';

export function AddPaymentDialog({ invoice, balance, onSaved, onClose }) {
  const [id] = useState(createId);
  const [row, setRow] = useState(() => ({ ...createPaymentRow(), amount: balance }));
  const [errors, setErrors] = useState({});
  const save = useAddPayment({ setErrors, onSaved });

  function submit(event) {
    event.preventDefault();
    const result = addPaymentSchema.safeParse({ ...toPayment(row), id });
    setErrors(Object.fromEntries((result.error?.issues ?? []).map((issue) => [issue.path.join('.'), issue.message])));
    if (result.success) save.mutate({ id: invoice._id, payment: result.data });
  }

  return (
    <Modal title="Add payment" onClose={onClose}>
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <p>Still to pay: <strong>{formatRupees(balance)}</strong></p>
        <PaymentRow row={row} errorOf={(name) => errors[name]} onChange={(values) => { setRow({ ...row, ...values }); setErrors({}); }} />
        {row.amount === balance && <p className="text-sm text-muted">This is the full amount, so the invoice will be generated.</p>}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Go back</Button>
          <Button type="submit" loading={save.isPending}>Save payment</Button>
        </div>
      </form>
    </Modal>
  );
}
