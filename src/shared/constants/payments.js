export const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash' }, { value: 'upi', label: 'UPI' }, { value: 'card', label: 'Card' },
  { value: 'bank', label: 'Bank transfer' }, { value: 'other', label: 'Other' },
];
// Bills made before payments were recorded.
export const NOT_RECORDED = 'unrecorded';

export const paymentLabel = (method) =>
  PAYMENT_METHODS.find(({ value }) => value === method)?.label ?? 'Not recorded';
export const sumPayments = (payments = []) => payments.reduce((sum, { amount }) => sum + amount, 0);
// A sale that is not fully paid has a sale number. It gets its invoice number with the last payment.
export const billName = (bill) => bill.invoice_no ?? bill.sale_no;
