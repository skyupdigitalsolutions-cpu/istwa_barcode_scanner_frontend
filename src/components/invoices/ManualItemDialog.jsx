import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { manualItemSchema } from '#shared';
import { listSarees } from '../../api/sarees.api.js';
import { useSareeByBarcode } from '../../hooks/useSareeByBarcode.js';
import { isCounted, leftFor, tooManyMessage } from '../../utils/stock.js';
import { Button } from '../ui/Button.jsx';
import { CheckboxField, ControlledField, RegisteredField } from '../ui/fields.jsx';
import { FormField } from '../ui/FormField.jsx';
import { Input } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { MoneyInput } from '../ui/MoneyInput.jsx';
import { WholeNumberInput } from '../ui/WholeNumberInput.jsx';
import { FoundSaree } from './FoundSaree.jsx';

// A saree of the list must be added with its barcode, because typed items do not use the stock.
async function isInList(name) {
  const same = (saree) => isCounted(saree) && saree.name.toLowerCase() === name.trim().toLowerCase();
  // The server checks it again, so a failed search does not stop the work here.
  return listSarees({ search: name.trim(), limit: 100 }).then(({ rows }) => rows.some(same), () => false);
}

function ItemFields({ gstAdded }) {
  return (
    <>
      <RegisteredField name="name" label="Item name" required maxLength={100} placeholder="Add item name, e.g. Blouse piece" />
      <CheckboxField name="is_saree" label={'Write "Saree -" before the name on the invoice'} />
      <div className="grid gap-4 sm:grid-cols-2">
        <ControlledField as={MoneyInput} name="price" label={`Price of one piece (${gstAdded ? 'without' : 'with'} GST)`} required />
        <RegisteredField name="hsn" label="HSN code" inputMode="numeric" maxLength={8} />
      </div>
    </>
  );
}

// Adds an item without scanning: by its barcode number, or typed completely by hand.
export function ManualItemDialog({ item, draft, gstAdded, onSaree, onSave, onClose }) {
  const [code, setCode] = useState('');
  const { saree, message, searching } = useSareeByBarcode(code);
  const form = useForm({ resolver: zodResolver(manualItemSchema),
    defaultValues: { name: item?.name ?? '', hsn: item?.hsn ?? '', price: item?.price, is_saree: item?.is_saree ?? true, qty: item?.qty ?? 1 } });

  const qty = useWatch({ control: form.control, name: 'qty' });
  const tooMany = saree && (qty ?? 1) > leftFor(draft, saree) ? tooManyMessage(draft, saree) : null;

  async function saveTyped(values) {
    if (values.name !== item?.name && await isInList(values.name)) {
      return form.setError('name', { message: 'This saree is in your list. Add it with its barcode, so its stock is counted.' }, { shouldFocus: true });
    }
    onSave(values);
    return onClose();
  }

  async function submit(event) {
    event.preventDefault();
    if (!code.trim()) return form.handleSubmit(saveTyped)();
    // A barcode was typed, so only the number of pieces comes from this form.
    if (!saree || tooMany || !await form.trigger('qty')) return undefined;
    onSaree(saree, form.getValues('qty'));
    return onClose();
  }

  return (
    <Modal title={item ? 'Change item' : 'Add item by hand'} onClose={onClose}>
      <FormProvider {...form}>
        <form noValidate className="flex flex-col gap-4" onSubmit={submit}>
          {!item && (
            <FormField label="Barcode number" error={message} hint={searching ? 'Searching…' : 'The details are filled in by themselves. Leave empty for an item without a barcode.'}>
              {(field) => <Input {...field} autoFocus autoCapitalize="characters" autoCorrect="off" spellCheck={false} maxLength={40} value={code} placeholder="IST-SIL-001 or SIL-1"
                onChange={(event) => setCode(event.target.value)} />}
            </FormField>
          )}
          {saree && <FoundSaree saree={saree} />}
          {!code.trim() && <ItemFields gstAdded={gstAdded} />}
          <ControlledField as={WholeNumberInput} name="qty" label="Pieces" required />
          {tooMany && <p role="alert" className="text-sm text-danger">{tooMany}</p>}
          {!code.trim() && <p className="text-sm text-muted">Only for items that are not in your saree list.</p>}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose}>Go back</Button>
            <Button type="submit" loading={form.formState.isSubmitting} disabled={Boolean(tooMany) || (Boolean(code.trim()) && !saree)}>{item ? 'Save item' : 'Add to bill'}</Button>
          </div>
        </form>
      </FormProvider>
    </Modal>
  );
}
