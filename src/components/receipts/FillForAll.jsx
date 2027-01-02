import { useState } from 'react';
import { Button } from '../ui/Button.jsx';
import { FormField } from '../ui/FormField.jsx';
import { Input } from '../ui/Input.jsx';

// One value for many sarees of a receipt, so it is typed only once.
export function FillForAll({ text, label, placeholder, isReady, onFill }) {
  const [value, setValue] = useState('');
  return (
    <div className="rounded-lg bg-warning-soft p-3">
      <p className="mb-2 text-sm text-warning">{text}</p>
      <FormField label={label}>
        {(field) => (
          <div className="flex gap-2">
            <Input {...field} value={value} maxLength={50} placeholder={placeholder} onChange={(event) => setValue(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter') return;
                event.preventDefault();
                if (isReady(value)) onFill(value.trim());
              }} />
            <Button variant="secondary" disabled={!isReady(value)} onClick={() => onFill(value.trim())}>Fill</Button>
          </div>
        )}
      </FormField>
    </div>
  );
}
