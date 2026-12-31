import { formatPercent } from '../../utils/numbers.js';
import { FormField } from '../ui/FormField.jsx';
import { Select } from '../ui/Select.jsx';

// One rate for the whole bill. The usual rate from Settings is already chosen.
export function GstRateSelect({ items, rates, onChange }) {
  const used = [...new Set(items.map((item) => item.gst_bp))];
  if (items.length === 0 || (rates.length === 1 && used.every((rate) => rates.includes(rate)))) return null;
  const all = [...new Set([...rates, ...(used.length === 1 ? used : [])])].sort((a, b) => a - b);
  return (
    <div className="mb-4">
      <FormField label="GST on the total">
        {(field) => <Select {...field} options={all.map((rate) => ({ value: rate, label: formatPercent(rate) }))}
          placeholder={used.length > 1 ? 'Different rates' : undefined} value={used.length === 1 ? used[0] : ''}
          onChange={(event) => event.target.value !== '' && onChange(Number(event.target.value))} />}
      </FormField>
    </div>
  );
}
