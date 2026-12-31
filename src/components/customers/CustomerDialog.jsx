import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { savedCustomerSchema } from '#shared';
import { useSaveCustomer } from '../../hooks/useCustomers.js';
import { toCustomerForm } from '../../utils/customerForm.js';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';
import { CustomerFormFields } from './CustomerFormFields.jsx';

export function CustomerDialog({ customer, onClose, onSaved = onClose }) {
  const form = useForm({ resolver: zodResolver(savedCustomerSchema), defaultValues: toCustomerForm(customer) });
  const save = useSaveCustomer({ setError: form.setError, onSaved });
  return (
    <Modal title={customer ? 'Edit customer' : 'Add customer'} onClose={onClose}>
      <FormProvider {...form}>
        <form noValidate className="flex flex-col gap-4" onSubmit={form.handleSubmit((values) => save.mutate({ id: customer?._id, values }))}>
          <CustomerFormFields nameRequired phoneRequired />
          {customer && <p className="text-sm text-muted">Bills that are already made keep their old details.</p>}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose}>Go back</Button>
            <Button type="submit" loading={save.isPending}>Save</Button>
          </div>
        </form>
      </FormProvider>
    </Modal>
  );
}
