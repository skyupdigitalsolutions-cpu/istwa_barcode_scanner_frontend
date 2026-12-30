import { formatRupees, sumPayments } from '#shared';
import { PENDING } from '../hooks/invoiceDraft.js';

const amountOf = (row) => row.amount ?? 0;
// In a paid bill the first payment is whatever the others leave open.
export const firstAmount = ({ rows }, total) => total - sumPayments(rows.slice(1).map((row) => ({ amount: amountOf(row) })));

export const toPayment = (row) => ({ method: row.method, amount: row.amount, date: row.date,
  received_by: row.method === 'cash' ? row.received_by : '' });

export function toPayments(payment, total) {
  if (payment.status === PENDING) return payment.rows.map(toPayment);
  if (total === 0) return [];
  return payment.rows.map((row, index) => toPayment(index === 0 ? { ...row, amount: firstAmount(payment, total) } : row));
}

export function checkPayment({ payment, customer }, total) {
  if (payment.status !== PENDING) {
    return firstAmount(payment, total) < 0 ? { payments: `The payments are more than the total of ${formatRupees(total)}` } : {};
  }
  return {
    ...(!customer.name.trim() && { 'customer.name': 'Enter the name, to know who has to pay' }),
    ...(sumPayments(payment.rows.map((row) => ({ amount: amountOf(row) }))) >= total && total > 0
      && { payments: 'This is the full amount. Choose "Paid" above.' }),
  };
}
