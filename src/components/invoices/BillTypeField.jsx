import { ChoiceButtons } from '../ui/ChoiceButtons.jsx';

const CHOICES = [{ value: true, label: 'With GST' }, { value: false, label: 'Without GST' }];

export function BillTypeField({ withGst, prefix, onChange }) {
  return (
    <div className="mb-4 flex flex-col gap-3">
      <ChoiceButtons legend="Kind of bill" name="with-gst" choices={CHOICES} value={withGst} onChange={onChange} />
      {!withGst && (
        <p className="rounded-lg bg-warning-soft p-3 text-sm text-warning">
          No GST is charged. This invoice gets its own numbers ({prefix}N/…). Use it only when the law allows a sale without GST.
        </p>
      )}
    </div>
  );
}
