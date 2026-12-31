import { indianToday } from '#shared';
import { Checkbox } from '../ui/Checkbox.jsx';
import { FormField } from '../ui/FormField.jsx';
import { Input } from '../ui/Input.jsx';

// A reminder to contact the customer, saved together with the bill.
export function BillFollowUp({ followUp, errors, onChange }) {
  const change = (values) => onChange({ ...followUp, ...values });
  return (
    <div className="flex flex-col gap-4">
      <Checkbox label="Add a follow-up" checked={Boolean(followUp)} onChange={(event) => onChange(event.target.checked ? { date: '', note: '' } : null)} />
      {followUp && (
        <>
          <FormField label="Follow-up date" required error={errors['follow_up.date']}>
            {(field) => <Input {...field} type="date" min={indianToday()} value={followUp.date} onChange={(event) => change({ date: event.target.value })} />}
          </FormField>
          <FormField label="Follow-up note" error={errors['follow_up.note']}>
            {(field) => <Input {...field} maxLength={200} placeholder="Call about the blouse piece" value={followUp.note} onChange={(event) => change({ note: event.target.value })} />}
          </FormField>
        </>
      )}
    </div>
  );
}
