import { indianToday, PAYMENT_METHODS } from '#shared';
import { FormField } from '../ui/FormField.jsx';
import { Input } from '../ui/Input.jsx';
import { MoneyInput } from '../ui/MoneyInput.jsx';
import { Select } from '../ui/Select.jsx';

// One payment: used in a new bill and for adding a payment later. 'amount' is given when it is worked out by itself.
export function PaymentRow({ row, amount, errorOf, onChange }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <FormField label="Payment method" error={errorOf('method')}>
        {(field) => <Select {...field} options={PAYMENT_METHODS} value={row.method} onChange={(event) => onChange({ method: event.target.value })} />}
      </FormField>
      <FormField label="Amount" error={errorOf('amount')}>
        {(field) => (amount === undefined
          ? <MoneyInput {...field} value={row.amount} onChange={(value) => onChange({ amount: value })} />
          : <MoneyInput {...field} value={amount} disabled onChange={() => {}} />)}
      </FormField>
      <FormField label="Payment date" error={errorOf('date')}>
        {(field) => <Input {...field} type="date" max={indianToday()} value={row.date ?? ''} onChange={(event) => onChange({ date: event.target.value })} />}
      </FormField>
      {row.method === 'cash' && (
        <FormField label="Received by" error={errorOf('received_by')}>
          {(field) => <Input {...field} maxLength={60} placeholder="Optional" value={row.received_by} onChange={(event) => onChange({ received_by: event.target.value })} />}
        </FormField>
      )}
    </div>
  );
}
