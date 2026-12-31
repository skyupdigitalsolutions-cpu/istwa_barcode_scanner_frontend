import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { billName, customerSchemaFor, LARGE_INVOICE } from '#shared';
import { EMPTY_CUSTOMER } from '../../hooks/invoiceDraft.js';
import { useChangeCustomer } from '../../hooks/useInvoices.js';
import { CustomerFormFields } from '../customers/CustomerFormFields.jsx';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';

export function EditCustomerDialog({ invoice, onClose }) {
  const isNeeded = invoice.totals.total >= LARGE_INVOICE || invoice.supply_state_code !== invoice.shop.state_code;
  const form = useForm({ resolver: zodResolver(customerSchemaFor(isNeeded)), defaultValues: { ...EMPTY_CUSTOMER, ...invoice.customer } });
  const save = useChangeCustomer({ setError: form.setError, onSaved: onClose });

  return (
    <Modal title={`Edit customer of ${billName(invoice)}`} onClose={onClose}>
      <FormProvider {...form}>
        <form noValidate className="flex flex-col gap-4" onSubmit={form.handleSubmit((customer) => save.mutate({ id: invoice._id, customer }))}>
          <CustomerFormFields nameRequired={isNeeded} addressRequired={isNeeded} />
          <p className="text-sm text-muted">The invoice number, items and total stay the same. The earlier details are kept in the history.</p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose}>Go back</Button>
            <Button type="submit" loading={save.isPending}>Save</Button>
          </div>
        </form>
      </FormProvider>
    </Modal>
  );
}
