import { Plus, Trash2 } from 'lucide-react';
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { AMOUNT, formatRupees, mrpFor, PERCENT, sellingPriceFor } from '#shared';
import { Button } from '../ui/Button.jsx';
import { ControlledField, RegisteredField } from '../ui/fields.jsx';
import { HundredthsInput } from '../ui/HundredthsInput.jsx';
import { IconButton } from '../ui/IconButton.jsx';
import { MoneyInput } from '../ui/MoneyInput.jsx';
import { Select } from '../ui/Select.jsx';
import { FillMrp } from './FillMrp.jsx';

const TYPES = [{ value: PERCENT, label: 'Percent (%)' }, { value: AMOUNT, label: 'Amount (₹)' }];
const SAMPLE = 100000;

function Example({ index }) {
  const rule = useWatch({ name: `margin_rules.${index}` });
  const cost = rule?.to ?? (rule?.from || SAMPLE);
  const selling = Number.isInteger(rule?.value) ? sellingPriceFor(cost, [rule]) : null;
  if (selling === null) return null;
  const mrp = mrpFor(cost, selling, [rule]);
  return <p className="col-span-full text-sm text-muted">Example: bought for {formatRupees(cost)}, sold for {formatRupees(selling)}{mrp ? `, MRP ${formatRupees(mrp)}` : ''}</p>;
}

export function MarginRulesField() {
  const { control, getValues } = useFormContext();
  const gstAdded = useWatch({ name: 'gst_added' });
  const { fields, append, remove } = useFieldArray({ control, name: 'margin_rules' });
  // The next range starts just after the last one.
  const addRange = () => {
    const last = getValues('margin_rules').at(-1);
    append({ from: last ? (last.to ?? last.from) + 100 : 0, to: undefined, type: PERCENT, value: undefined, mrp_type: PERCENT, mrp_value: undefined });
  };
  return (
    <div className="flex flex-col gap-4">
      <p className="text-muted">Choose the margins for each range of purchase prices. The selling price {gstAdded ? '(GST is added on the bill)' : '(with GST)'} is the purchase price plus its margin. The MRP is the selling price plus the MRP margin; leave that empty for no MRP. Changed margins are used for new sarees and new purchase prices; sarees that are already saved keep their prices.</p>
      {fields.map((field, index) => (
        <div key={field.id} className="flex items-start gap-1 border-b border-line pb-4">
          <div className="grid flex-1 grid-cols-2 gap-3 xl:grid-cols-6">
            <ControlledField as={MoneyInput} name={`margin_rules.${index}.from`} label="Bought from" required />
            <ControlledField as={MoneyInput} name={`margin_rules.${index}.to`} label="Up to" placeholder="No limit" />
            <RegisteredField as={Select} name={`margin_rules.${index}.type`} label="Margin in" options={TYPES} />
            <ControlledField as={HundredthsInput} name={`margin_rules.${index}.value`} label="Margin" required />
            <RegisteredField as={Select} name={`margin_rules.${index}.mrp_type`} label="MRP margin in" options={TYPES} />
            <ControlledField as={HundredthsInput} name={`margin_rules.${index}.mrp_value`} label="MRP margin" />
            <Example index={index} />
          </div>
          <div className="pt-6"><IconButton icon={Trash2} label={`Remove range ${index + 1}`} tone="text-danger" onClick={() => remove(index)} /></div>
        </div>
      ))}
      <div><Button variant="secondary" icon={Plus} onClick={addRange}>Add price range</Button></div>
      <FillMrp />
    </div>
  );
}
