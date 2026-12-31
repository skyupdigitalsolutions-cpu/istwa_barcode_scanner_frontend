import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { fabricCode } from '#shared';
import { Button } from '../ui/Button.jsx';
import { FormField } from '../ui/FormField.jsx';
import { Input } from '../ui/Input.jsx';

const isEmpty = (row) => !row.saree && !row.fabric?.trim();

// Receipts often do not name the fabric, but the barcode needs it.
export function FabricForAll() {
  const { setValue, getValues } = useFormContext();
  const count = useWatch({ name: 'rows' }).filter(isEmpty).length;
  const [fabric, setFabric] = useState('');
  if (count === 0) return null;
  const fill = () => getValues('rows').forEach((row, index) =>
    isEmpty(row) && setValue(`rows.${index}.fabric`, fabric.trim(), { shouldValidate: true }));
  return (
    <div className="rounded-lg bg-warning-soft p-3">
      <p className="mb-2 text-sm text-warning">The receipt does not name the fabric of {count} {count === 1 ? 'saree' : 'sarees'}. The barcode needs it, for example IST-SIL-001 for silk.</p>
      <FormField label="Same fabric for all of them">
        {(field) => (
          <div className="flex gap-2">
            <Input {...field} value={fabric} maxLength={50} placeholder="Silk" onChange={(event) => setFabric(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter') return;
                event.preventDefault();
                if (fabricCode(fabric)) fill();
              }} />
            <Button variant="secondary" disabled={!fabricCode(fabric)} onClick={fill}>Fill</Button>
          </div>
        )}
      </FormField>
    </div>
  );
}
