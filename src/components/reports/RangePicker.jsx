import { indianDate, indianToday } from '#shared';
import { FormField } from '../ui/FormField.jsx';
import { Input } from '../ui/Input.jsx';
import { Button } from '../ui/Button.jsx';

const daysAgo = (days) => indianDate(Date.now() - days * 24 * 60 * 60 * 1000);
export const thisMonth = () => ({ from: `${indianToday().slice(0, 8)}01`, to: indianToday() });
const choices = [
  ['Today', () => ({ from: indianToday(), to: indianToday() })],
  ['Last 7 days', () => ({ from: daysAgo(6), to: indianToday() })],
  ['This month', thisMonth],
];

export function RangePicker({ range, error, onChange }) {
  const field = (name, label) => (
    <FormField label={label} error={name === 'to' ? error : undefined}>
      {(props) => <Input {...props} type="date" value={range[name]} onChange={(event) => onChange({ ...range, [name]: event.target.value })} />}
    </FormField>
  );
  return (
    <div className="mb-5 flex flex-wrap items-end gap-3 print:hidden">
      {field('from', 'From')}
      {field('to', 'To')}
      <div className="flex flex-wrap gap-2">
        {choices.map(([label, get]) => <Button key={label} variant="secondary" onClick={() => onChange(get())}>{label}</Button>)}
      </div>
    </div>
  );
}
