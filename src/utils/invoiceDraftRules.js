import { calculateInvoice, formatRupees, invoiceSchema } from '#shared';
import { PENDING } from '../hooks/invoiceDraft.js';
import { checkPayment, toPayments } from './paymentRules.js';
import { isTooMany } from './stock.js';

// The discount in paise. A percentage follows the quantity.
export const discountOf = (item) => (item.discount_type === 'percent'
  ? Math.floor((item.price * item.qty * (item.percent ?? 0)) / 10000) : item.discount);

const isValidDiscount = (item) =>
  Number.isInteger(discountOf(item)) && discountOf(item) >= 0 && discountOf(item) <= item.price * item.qty;

// Totals for the screen. A discount that is not valid yet counts as zero until it is corrected.
export function previewInvoice(draft, shopState) {
  const lines = draft.items.map((item) => ({ ...item, discount: isValidDiscount(item) ? discountOf(item) : 0 }));
  const isInterState = Boolean(draft.delivery_state_code) && draft.delivery_state_code !== shopState;
  return { ...calculateInvoice(lines, isInterState, { roundOff: draft.round_off ?? true, gstAdded: draft.gst_added ?? false }), isInterState };
}

// Only a paid bill has an invoice to send. Automatic sending leaves out customers without a mobile number.
export const isSendChosen = (draft, settings) => draft.send_whatsapp ?? settings.whatsapp_auto;
export const needsPhoneToSend = (draft) => draft.send_whatsapp === true && draft.payment.status !== PENDING;
export const willSend = (draft, settings) => settings.whatsapp_ready && isSendChosen(draft, settings)
  && draft.payment.status !== PENDING && Boolean(draft.customer.phone.trim());

export const toRequest = (draft, total) => ({
  request_id: draft.request_id,
  replaces: draft.replaces?.id,
  customer: draft.customer,
  delivery_state_code: draft.delivery_state_code,
  items: draft.items.map((item) => ({ ...(item.manual
    ? { manual: { name: item.name, hsn: item.hsn ?? undefined, price: item.price, is_saree: item.is_saree } } : { barcode: item.barcode }), qty: item.qty, discount: discountOf(item), gst_bp: draft.with_gst ? item.gst_bp : undefined })),
  with_gst: draft.with_gst,
  round_off: draft.round_off ?? true,
  payments: toPayments(draft.payment, total),
  expected_total: total,
  follow_up: draft.follow_up ?? undefined,
});

export function checkDraft(draft, total, maxDiscount) {
  const result = invoiceSchema.safeParse(toRequest(draft, total));
  const errors = { ...checkPayment(draft, total) };
  // Shown together with a missing date, not only after it.
  if (draft.follow_up && !draft.customer.phone.trim()) errors['customer.phone'] = 'A follow-up needs the mobile number';
  if (needsPhoneToSend(draft) && !draft.customer.phone.trim()) errors['customer.phone'] = 'WhatsApp needs the mobile number';
  result.error?.issues.forEach((issue) => { errors[issue.path.join('.')] ??= issue.message; });
  draft.items.forEach((item, index) => {
    const limit = Math.floor((item.price * item.qty * maxDiscount) / 10000);
    if (discountOf(item) > limit) errors[`items.${index}.discount`] ??= `Highest discount: ${formatRupees(limit)} (${maxDiscount / 100}%)`;
    if (isTooMany(item)) errors[`items.${index}.qty`] ??= `Only ${item.stock} in stock`;
  });
  return { errors, isValid: Object.keys(errors).length === 0, values: result.data };
}

// The bill as it will look, before it has a number.
export const toPreviewInvoice = ({ draft, values, lines, totals, settings }) => ({
  status: 'active', payments: values.payments, ...(draft.payment.status === PENDING ? { sale_no: 'Preview' } : { invoice_no: 'Preview' }), created_at: new Date(), shop: settings, lines, totals,
  gst_added: draft.gst_added, with_gst: draft.with_gst, replaces_no: draft.replaces?.no, customer: values.customer, supply_state_code: draft.delivery_state_code || settings.state_code,
});
