import { useWatch } from 'react-hook-form';
import { formatPercent } from '../../utils/numbers.js';
import { ControlledField } from '../ui/fields.jsx';
import { Select } from '../ui/Select.jsx';

export function DefaultGstField() {
  const rates = useWatch({ name: 'gst_rates' });
  return <ControlledField as={Select} name="default_gst_bp" label="GST rate for bills" placeholder="Choose"
    options={rates.map((rate) => ({ value: rate, label: formatPercent(rate) }))} hint="Worked out on the total of the bill. You can choose another rate on the bill." />;
}
