import { Checkbox } from '../ui/Checkbox.jsx';
import { FormField } from '../ui/FormField.jsx';
import { Select } from '../ui/Select.jsx';
import { LABEL_SIZE_OPTIONS } from './labelSizes.js';

const FIELDS = [['region', 'Region'], ['name', 'Saree name'], ['price', 'Selling price'], ['mrp', 'MRP']];

export function LabelOptions({ size, onSizeChange, fields, onFieldsChange }) {
  return (
    <div className="flex flex-col gap-2">
      <FormField label="Sticker size">
        {(field) => (
          <Select {...field} value={size} options={LABEL_SIZE_OPTIONS} onChange={(event) => onSizeChange(event.target.value)} />
        )}
      </FormField>
      <fieldset>
        <legend className="text-sm font-medium">Show on the sticker</legend>
        {FIELDS.map(([name, label]) => (
          <Checkbox key={name} label={label} checked={fields[name]}
            onChange={(event) => onFieldsChange({ ...fields, [name]: event.target.checked })} />
        ))}
      </fieldset>
    </div>
  );
}
