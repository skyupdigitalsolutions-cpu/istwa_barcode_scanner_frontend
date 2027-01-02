import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { indianToday, purchaseSchema } from '#shared';
import { useCreatePurchase } from '../../hooks/usePurchases.js';
import { SareePicker } from '../sarees/SareePicker.jsx';
import { SareeSummary } from '../sarees/SareeSummary.jsx';
import { Button } from '../ui/Button.jsx';
import { ControlledField, RegisteredField } from '../ui/fields.jsx';
import { Modal } from '../ui/Modal.jsx';
import { MoneyInput } from '../ui/MoneyInput.jsx';
import { WholeNumberInput } from '../ui/WholeNumberInput.jsx';

export function PurchaseDialog({ onClose }) {
  const [saree, setSaree] = useState(null);
  const form = useForm({ resolver: zodResolver(purchaseSchema),
    defaultValues: { date: indianToday(), code: '', qty: undefined, price: undefined, supplier: '', invoice_no: '', note: '' } });
  const save = useCreatePurchase({ setError: form.setError, onSaved: onClose });

  function pick(chosen) {
    setSaree(chosen);
    form.setValue('code', chosen.barcode, { shouldValidate: true });
    form.setValue('price', chosen.purchase_price ?? undefined);
  }

  return (
    <Modal title="Add purchase" onClose={onClose}>
      <FormProvider {...form}>
        <form noValidate onSubmit={form.handleSubmit((values) => save.mutate(values))} className="flex flex-col gap-4">
          {saree
            ? <div className="flex items-center justify-between gap-3"><SareeSummary saree={saree} /><Button variant="secondary" onClick={() => setSaree(null)}>Change</Button></div>
            : <SareePicker onPick={pick} />}
          {form.formState.errors.code && !saree && <p role="alert" className="text-sm text-danger">Choose a saree</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <RegisteredField name="date" label="Purchase date" required type="date" max={indianToday()} />
            <ControlledField as={WholeNumberInput} name="qty" label="Pieces" required placeholder="Add pieces, e.g. 10" />
            <ControlledField as={MoneyInput} name="price" label="Purchase price (each)" />
            <RegisteredField name="supplier" label="Supplier" maxLength={100} />
            <RegisteredField name="invoice_no" label="Purchase invoice no." maxLength={50} />
            <RegisteredField name="note" label="Note" maxLength={200} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose}>Go back</Button>
            <Button type="submit" loading={save.isPending}>Add to stock</Button>
          </div>
        </form>
      </FormProvider>
    </Modal>
  );
}
