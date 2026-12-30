import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { customerSchemaFor, LARGE_INVOICE, STATES } from '#shared';
import { EMPTY_CUSTOMER } from '../../hooks/invoiceDraft.js';
import { useChangeCustomer } from '../../hooks/useInvoices.js';
import { Button } from '../ui/Button.jsx';
import { RegisteredField } from '../ui/fields.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Select } from '../ui/Select.jsx';
import { Textarea } from '../ui/Textarea.jsx';

const states = STATES.map(({ code, name }) => ({ value: code, label: `${name} (${code})` }));

export function EditCustomerDialog({ invoice, onClose }) {
  const isNeeded = invoice.totals.total >= LARGE_INVOICE || invoice.supply_state_code !== invoice.shop.state_code;
  const form = useForm({ resolver: zodResolver(customerSchemaFor(isNeeded)), defaultValues: { ...EMPTY_CUSTOMER, ...invoice.customer } });
  const save = useChangeCustomer({ setError: form.setError, onSaved: onClose });

  return (
    <Modal title={`Edit customer of ${invoice.invoice_no}`} onClose={onClose}>
      <FormProvider {...form}>
        <form noValidate className="flex flex-col gap-4" onSubmit={form.handleSubmit((customer) => save.mutate({ id: invoice._id, customer }))}>
          <RegisteredField name="name" label="Name" required={isNeeded} maxLength={100} />
          <RegisteredField name="phone" label="Mobile number" inputMode="tel" maxLength={10} />
          <RegisteredField name="gstin" label="GSTIN" maxLength={15} className="uppercase" />
          <RegisteredField as={Textarea} name="address" label="Address" required={isNeeded} maxLength={250} />
          <RegisteredField as={Select} name="state_code" label="State" required={isNeeded} options={states} placeholder="Choose a state" />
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
