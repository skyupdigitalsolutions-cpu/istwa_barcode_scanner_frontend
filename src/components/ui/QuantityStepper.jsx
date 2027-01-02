import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { IconButton } from './IconButton.jsx';
import { Input } from './Input.jsx';

export function QuantityStepper({ value, onChange, min = 1, max: highest = 999, label, invalid = false }) {
  const [draft, setDraft] = useState(null);
  const max = Math.min(highest, 999);
  const limit = (number) => Math.min(max, Math.max(min, Math.trunc(number) || min));

  return (
    <div className="flex items-center gap-1">
      <IconButton icon={Minus} label={`Less: ${label}`} disabled={value <= min} onClick={() => onChange(limit(value - 1))} />
      <Input inputMode="numeric" aria-label={label} aria-invalid={invalid} value={draft ?? value} className="w-16 text-center"
        onChange={(event) => setDraft(event.target.value.replace(/\D/g, '').slice(0, 3))}
        onBlur={() => {
          if (draft !== null) onChange(limit(Number(draft)));
          setDraft(null);
        }}
        onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()} />
      <IconButton icon={Plus} label={`More: ${label}`} disabled={value >= max} onClick={() => onChange(limit(value + 1))} />
    </div>
  );
}
