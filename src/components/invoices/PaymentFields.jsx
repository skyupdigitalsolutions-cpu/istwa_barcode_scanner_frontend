import { Plus, Trash2 } from 'lucide-react';
import { formatRupees } from '#shared';
import { createPaymentRow, PAID, PENDING } from '../../hooks/invoiceDraft.js';
import { cn } from '../../utils/cn.js';
import { firstAmount } from '../../utils/paymentRules.js';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { IconButton } from '../ui/IconButton.jsx';
import { PaymentRow } from './PaymentRow.jsx';

const CHOICES = [{ value: PAID, label: 'Paid' }, { value: PENDING, label: 'Payment pending' }];

function StatusChoice({ value, onChange }) {
  return (
    <fieldset className="grid grid-cols-2 gap-2">
      <legend className="sr-only">Payment status</legend>
      {CHOICES.map((choice) => (
        <label key={choice.value} className={cn('flex min-h-11 cursor-pointer items-center justify-center rounded-lg border px-2 text-center has-focus-visible:outline-2 has-focus-visible:outline-brand-600',
          value === choice.value ? 'border-brand-600 bg-brand-50 font-medium text-brand-600' : 'border-field')}>
          <input type="radio" name="payment-status" className="sr-only" checked={value === choice.value} onChange={() => onChange(choice.value)} />
          {choice.label}
        </label>
      ))}
    </fieldset>
  );
}

export function PaymentFields({ payment, total, errors, onChange }) {
  const { status, rows } = payment;
  const isPaid = status === PAID;
  const setRows = (next) => onChange({ ...payment, rows: next });
  const setStatus = (next) => onChange({ status: next, rows: next === PAID ? [createPaymentRow()] : [] });
  let addText = isPaid ? 'Paid in two ways' : 'Add money received now';
  if (rows.length > (isPaid ? 1 : 0)) addText = 'Add another payment';
  const received = rows.reduce((sum, row) => sum + (row.amount ?? 0), 0);

  return (
    <Card title="Payment">
      <div className="flex flex-col gap-4">
        <StatusChoice value={status} onChange={setStatus} />
        {!isPaid && (
          <p className="rounded-lg bg-warning-soft p-3 text-sm text-warning">
            The sarees are counted as sold. The invoice is generated when the full amount is paid.
          </p>
        )}
        {rows.map((row, index) => (
          <div key={index} className="flex items-start gap-1 not-first:border-t not-first:border-line not-first:pt-4">
            <div className="flex-1">
              <PaymentRow row={row} amount={isPaid && index === 0 ? firstAmount(payment, total) : undefined}
                errorOf={(name) => errors[`payments.${index}.${name}`]}
                onChange={(values) => setRows(rows.map((item, i) => (i === index ? { ...item, ...values } : item)))} />
            </div>
            {(!isPaid || index > 0) && (
              <div className="pt-6"><IconButton icon={Trash2} label={`Remove payment ${index + 1}`} tone="text-danger" onClick={() => setRows(rows.filter((_, i) => i !== index))} /></div>
            )}
          </div>
        ))}
        {errors.payments && <p role="alert" className="text-sm text-danger">{errors.payments}</p>}
        {!isPaid && <p className="flex justify-between font-medium"><span>Still to pay</span><span className="tabular-nums">{formatRupees(Math.max(0, total - received))}</span></p>}
        {rows.length < 10 && (
          <Button variant="secondary" icon={Plus} onClick={() => setRows([...rows, { ...createPaymentRow(), method: isPaid ? 'upi' : 'cash' }])}>
            {addText}
          </Button>
        )}
      </div>
    </Card>
  );
}
