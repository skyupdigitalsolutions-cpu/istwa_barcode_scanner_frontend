import { Plus, Trash2 } from 'lucide-react';
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { AMOUNT, formatRupees, PERCENT, sellingPriceFor } from '#shared';
import { Button } from '../ui/Button.jsx';
import { ControlledField, RegisteredField } from '../ui/fields.jsx';
import { HundredthsInput } from '../ui/HundredthsInput.jsx';
import { IconButton } from '../ui/IconButton.jsx';
import { MoneyInput } from '../ui/MoneyInput.jsx';
import { Select } from '../ui/Select.jsx';

const TYPES = [{ value: PERCENT, label: 'Percent (%)' }, { value: AMOUNT, label: 'Amount (₹)' }];

function Example({ index }) {
  const rule = useWatch({ name: `margin_rules.${index}` });
  const selling = Number.isInteger(rule?.value) ? sellingPriceFor(rule.to ?? rule.from, [rule]) : null;
  if (selling === null) return null;
  return <p className="text-sm text-muted sm:col-span-4">Example: bought for {formatRupees(rule.to ?? rule.from)}, sold for {formatRupees(selling)}</p>;
}

export function MarginRulesField() {
  const { control, getValues } = useFormContext();
  const gstAdded = useWatch({ name: 'gst_added' });
  const { fields, append, remove } = useFieldArray({ control, name: 'margin_rules' });
  // The next range starts just after the last one.
  const addRange = () => {
    const last = getValues('margin_rules').at(-1);
    append({ from: last ? (last.to ?? last.from) + 100 : 0, to: undefined, type: PERCENT, value: undefined });
  };
  return (
    <div className="flex flex-col gap-4">
      <p className="text-muted">Choose a margin for each range of purchase prices. The selling price {gstAdded ? '(GST is added on the bill)' : '(with GST)'} is always worked out from it. A changed margin is used for new sarees and new purchase prices; sarees that are already saved keep their price.</p>
      {fields.map((field, index) => (
        <div key={field.id} className="flex items-start gap-1 border-b border-line pb-4">
          <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4">
            <ControlledField as={MoneyInput} name={`margin_rules.${index}.from`} label="Bought from" required />
            <ControlledField as={MoneyInput} name={`margin_rules.${index}.to`} label="Up to" placeholder="No limit" />
            <RegisteredField as={Select} name={`margin_rules.${index}.type`} label="Margin in" options={TYPES} />
            <ControlledField as={HundredthsInput} name={`margin_rules.${index}.value`} label="Margin" required />
            <Example index={index} />
          </div>
          <div className="pt-6"><IconButton icon={Trash2} label={`Remove range ${index + 1}`} tone="text-danger" onClick={() => remove(index)} /></div>
        </div>
      ))}
      <div><Button variant="secondary" icon={Plus} onClick={addRange}>Add price range</Button></div>
    </div>
  );
}
