import { indianDate, indianToday } from '#shared';
import { cn } from '../../utils/cn.js';
import { FormField } from '../ui/FormField.jsx';
import { Input } from '../ui/Input.jsx';

const daysAgo = (days) => indianDate(Date.now() - days * 24 * 60 * 60 * 1000);
// India's financial year starts in April.
function thisYear() {
  const [year, month] = indianToday().split('-').map(Number);
  return { from: `${month >= 4 ? year : year - 1}-04-01`, to: indianToday() };
}
export const thisMonth = () => ({ from: `${indianToday().slice(0, 8)}01`, to: indianToday() });
const choices = [
  ['Today', () => ({ from: indianToday(), to: indianToday() })],
  ['7 days', () => ({ from: daysAgo(6), to: indianToday() })],
  ['30 days', () => ({ from: daysAgo(29), to: indianToday() })],
  ['This month', thisMonth],
  ['This year', thisYear],
];

export function RangePicker({ range, error, onChange }) {
  const field = (name, label) => (
    <FormField label={label} error={name === 'to' ? error : undefined}>
      {(props) => <Input {...props} type="date" value={range[name]} onChange={(event) => onChange({ ...range, [name]: event.target.value })} />}
    </FormField>
  );
  const isChosen = (value) => value.from === range.from && value.to === range.to;
  const active = choices.findIndex(([, get]) => isChosen(get()));
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4 rounded-xl border border-line bg-surface p-4 print:hidden">
      <div className="flex flex-wrap gap-2">
        {choices.map(([label, get], index) => (
          <button key={label} type="button" aria-pressed={index === active} onClick={() => onChange(get())}
            className={cn('min-h-11 rounded-full border px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
              index === active ? 'border-brand-600 bg-brand-600 font-medium text-white' : 'border-field hover:bg-canvas')}>{label}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">{field('from', 'From')}{field('to', 'To')}</div>
    </div>
  );
}
