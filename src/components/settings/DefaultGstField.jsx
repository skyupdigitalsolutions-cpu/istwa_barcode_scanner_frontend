import { useWatch } from 'react-hook-form';
import { formatPercent } from '../../utils/numbers.js';
import { RegisteredField } from '../ui/fields.jsx';
import { Select } from '../ui/Select.jsx';

const toNumber = { setValueAs: (value) => (value === '' ? undefined : Number(value)) };

export function DefaultGstField() {
  const rates = useWatch({ name: 'gst_rates' });
  return <RegisteredField as={Select} name="default_gst_bp" label="GST rate for bills" rules={toNumber} placeholder="Choose"
    options={rates.map((rate) => ({ value: rate, label: formatPercent(rate) }))} hint="Worked out on the total of the bill. You can choose another rate on the bill." />;
}
