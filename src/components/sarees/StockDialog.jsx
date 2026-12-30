import { useState } from 'react';
import { stockChangeSchema } from '#shared';
import { useChangeStock } from '../../hooks/useSarees.js';
import { Button } from '../ui/Button.jsx';
import { FormField } from '../ui/FormField.jsx';
import { Input } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Select } from '../ui/Select.jsx';

const MODES = [{ value: 'add', label: 'Add new pieces' }, { value: 'count', label: 'Correct the count' }];
const NUMBER_LABELS = { add: 'How many new pieces?', count: 'How many pieces are there now?' };

export function StockDialog({ saree, onClose }) {
  const [mode, setMode] = useState('add');
  const [number, setNumber] = useState('');
  const [error, setError] = useState(null);
  const save = useChangeStock({ onSaved: onClose });
  const now = saree.stock ?? 0;
  const isNumber = /^\d+$/.test(number);
  const after = mode === 'add' ? now + Number(number) : Number(number);

  function submit(event) {
    event.preventDefault();
    if (!isNumber) return setError('Enter a whole number');
    // Only the difference is sent, so a sale made at the same time is not lost.
    const result = stockChangeSchema.safeParse({ change: after - now });
    if (!result.success) return setError(result.error.issues[0].message);
    return save.mutate({ id: saree._id, ...result.data });
  }

  return (
    <Modal title={`Stock of ${saree.name}`} onClose={onClose}>
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <FormField label="What do you want to do?">
          {(field) => <Select {...field} options={MODES} value={mode} onChange={(event) => setMode(event.target.value)} />}
        </FormField>
        <FormField label={NUMBER_LABELS[mode]} required error={error}>
          {(field) => (
            <Input {...field} autoFocus inputMode="numeric" maxLength={6} value={number}
              onChange={(event) => { setNumber(event.target.value.trim()); setError(null); }} />
          )}
        </FormField>
        <p>In stock now: <strong>{saree.stock ?? 'not set'}</strong>{isNumber && <>, after saving: <strong>{after}</strong></>}</p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Go back</Button>
          <Button type="submit" loading={save.isPending}>Save stock</Button>
        </div>
      </form>
    </Modal>
  );
}
