import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { billName, cancelInvoiceSchema } from '#shared';
import { useCancelInvoice } from '../../hooks/useInvoices.js';
import { Button } from '../ui/Button.jsx';
import { RegisteredField } from '../ui/fields.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Textarea } from '../ui/Textarea.jsx';

export function CancelInvoiceDialog({ invoice, onClose }) {
  const form = useForm({ resolver: zodResolver(cancelInvoiceSchema), defaultValues: { reason: '' } });
  const cancel = useCancelInvoice({ onCancelled: onClose });
  return (
    <Modal title={`Cancel ${billName(invoice)}?`} onClose={onClose}>
      <FormProvider {...form}>
        <form noValidate onSubmit={form.handleSubmit(({ reason }) => cancel.mutate({ id: invoice._id, reason }))}>
          <p className="mb-4 text-muted">This cannot be undone. The number stays in the list and is not used again. The sarees go back into stock, and its payments are no longer counted in the reports.</p>
          <RegisteredField as={Textarea} name="reason" label="Reason" required maxLength={200} />
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose}>Go back</Button>
            <Button type="submit" variant="danger" loading={cancel.isPending}>{invoice.invoice_no ? 'Cancel invoice' : 'Cancel sale'}</Button>
          </div>
        </form>
      </FormProvider>
    </Modal>
  );
}
