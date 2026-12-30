import { FormField } from '../ui/FormField.jsx';
import { HundredthsInput } from '../ui/HundredthsInput.jsx';
import { Select } from '../ui/Select.jsx';

const TYPES = [{ value: 'amount', label: '₹' }, { value: 'percent', label: '%' }];

export function DiscountField({ item, error, onChange }) {
  const isPercent = item.discount_type === 'percent';
  const key = isPercent ? 'percent' : 'discount';
  return (
    <FormField label="Discount" error={error}>
      {(field) => (
        <div className="flex gap-1">
          <Select aria-label={`Discount type of ${item.name}`} className="w-16 px-2" options={TYPES} value={isPercent ? 'percent' : 'amount'}
            onChange={(event) => onChange({ discount_type: event.target.value, discount: 0, percent: 0 })} />
          <HundredthsInput key={key} {...field} className="w-24" value={item[key]} onChange={(value) => onChange({ [key]: value ?? 0 })} />
        </div>
      )}
    </FormField>
  );
}
