import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { fabricCode } from '#shared';
import { mustCheckFabric } from '../../utils/receiptForm.js';
import { Button } from '../ui/Button.jsx';
import { FormField } from '../ui/FormField.jsx';
import { Input } from '../ui/Input.jsx';

// Receipts often do not name the fabric, but the barcode needs it. Empty and guessed ones can be set together.
export function FabricForAll() {
  const { setValue, getValues } = useFormContext();
  const count = useWatch({ name: 'rows' }).filter(mustCheckFabric).length;
  const [fabric, setFabric] = useState('');
  if (count === 0) return null;
  const fill = () => getValues('rows').forEach((row, index) =>
    mustCheckFabric(row) && setValue(`rows.${index}.fabric`, fabric.trim(), { shouldValidate: true }));
  return (
    <div className="rounded-lg bg-warning-soft p-3">
      <p className="mb-2 text-sm text-warning">The receipt does not name the fabric of {count} {count === 1 ? 'saree' : 'sarees'}. Please check what is filled in: the barcode uses it, for example IST-SIL-001 for silk, and does not change later.</p>
      <FormField label={`Same fabric for ${count === 1 ? 'it' : `these ${count}`}`}>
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
