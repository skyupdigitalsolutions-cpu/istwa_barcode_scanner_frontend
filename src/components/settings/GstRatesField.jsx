import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Controller, useFormContext } from 'react-hook-form';
import { formatPercent } from '../../utils/numbers.js';
import { Button } from '../ui/Button.jsx';
import { FormField } from '../ui/FormField.jsx';
import { HundredthsInput } from '../ui/HundredthsInput.jsx';

function RateList({ rates, onChange, error }) {
  const [rate, setRate] = useState(undefined);
  const [problem, setProblem] = useState(null);

  function add() {
    if (!Number.isInteger(rate) || rate < 0 || rate > 10000) return setProblem('Enter a rate from 0 to 100');
    setProblem(null);
    setRate(undefined);
    return onChange([...new Set([...rates, rate])].sort((a, b) => a - b));
  }

  return (
    <div className="flex flex-col gap-2">
      <FormField label="GST rates you use (%)" required error={problem ?? error}>
        {(field) => (
          <div className="flex gap-2">
            <HundredthsInput {...field} value={rate} onChange={setRate} placeholder="5"
              onKeyDown={(event) => {
                if (event.key !== 'Enter') return;
                event.preventDefault();
                add();
              }} />
            <Button variant="secondary" icon={Plus} onClick={add}>Add</Button>
          </div>
        )}
      </FormField>
      <ul className="flex flex-wrap gap-2">
        {rates.map((item) => (
          <li key={item}>
            <button type="button" aria-label={`Remove ${formatPercent(item)}`} onClick={() => onChange(rates.filter((r) => r !== item))}
              className="flex min-h-11 items-center gap-2 rounded-full border border-line bg-canvas px-4 hover:border-danger">
              {formatPercent(item)} <X aria-hidden className="size-4 text-muted" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function GstRatesField() {
  const { control } = useFormContext();
  return (
    <Controller control={control} name="gst_rates" render={({ field, fieldState }) => (
      <RateList rates={field.value} onChange={field.onChange} error={fieldState.error?.message} />
    )} />
  );
}
