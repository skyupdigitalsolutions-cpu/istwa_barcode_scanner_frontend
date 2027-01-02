import { zodResolver } from '@hookform/resolvers/zod';
import { PackagePlus, Plus } from 'lucide-react';
import { FormProvider, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { indianToday, RECEIPT_MAX_ROWS, receiveSchema } from '#shared';
import { useReceiveReceipt } from '../../hooks/usePurchases.js';
import { EMPTY_ROW, toReceiptForm, toReceiveRequest } from '../../utils/receiptForm.js';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { CheckboxField, ControlledField, RegisteredField } from '../ui/fields.jsx';
import { HundredthsInput } from '../ui/HundredthsInput.jsx';
import { FabricForAll } from './FabricForAll.jsx';
import { ReceiptPreview } from './ReceiptPreview.jsx';
import { ReceiptRow } from './ReceiptRow.jsx';
import { ReceiptTotals } from './ReceiptTotals.jsx';
import { RegionForAll } from './RegionForAll.jsx';

const check = zodResolver(receiveSchema);
const resolver = (values, context, options) => check(toReceiveRequest(values), context, options);

export function ReceiptReview({ receipt, file, margins, onSaved, onCancel }) {
  const form = useForm({ resolver, defaultValues: toReceiptForm(receipt) });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'rows' });
  const gstBp = useWatch({ control: form.control, name: 'gst_bp' });
  const save = useReceiveReceipt({ setError: form.setError, onSaved });
  const problem = form.formState.errors.rows?.root ?? form.formState.errors.rows;

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={form.handleSubmit((values) => save.mutate(values))} className="grid items-start gap-5 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-5 lg:order-last">
          <ReceiptPreview file={file} />
          <Card title="Purchase details">
            <div className="flex flex-col gap-4">
              <RegisteredField name="supplier" label="Supplier" maxLength={100} />
              <RegisteredField name="invoice_no" label="Purchase invoice no." maxLength={50} />
              <RegisteredField name="date" label="Purchase date" required type="date" max={indianToday()} />
              <ControlledField as={HundredthsInput} name="gst_bp" label="GST on the receipt (%)" placeholder="5" hint="Saved with the purchase. Leave empty for a receipt without GST." />
              {gstBp > 0 && <CheckboxField name="add_gst" label="Work out the selling price from the price with GST" />}
            </div>
          </Card>
        </div>
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-2">
          <Card title="Please check the sarees">
            <div className="flex flex-col gap-3"><RegionForAll /><FabricForAll /></div>
            <ul className="mt-4 divide-y divide-line">
              {fields.map((field, index) => <ReceiptRow key={field.id} index={index} margins={margins} onRemove={() => remove(index)} />)}
            </ul>
            {typeof problem?.message === 'string' && <p role="alert" className="mt-2 text-sm text-danger">{problem.message}</p>}
            {fields.length < RECEIPT_MAX_ROWS && <Button variant="secondary" icon={Plus} className="mt-4" onClick={() => append(EMPTY_ROW)}>Add a row</Button>}
          </Card>
          <Card>
            <ReceiptTotals receipt={receipt} />
            <div className="mt-4 flex flex-wrap gap-2">
              <Button type="submit" icon={PackagePlus} loading={save.isPending}>Save and add to stock</Button>
              <Button variant="secondary" disabled={save.isPending} onClick={onCancel}>Scan another receipt</Button>
            </div>
          </Card>
        </div>
      </form>
    </FormProvider>
  );
}
