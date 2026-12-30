import { calculateInvoice, formatRupees, invoiceSchema } from '#shared';

const isValidDiscount = (item) =>
  Number.isInteger(item.discount) && item.discount >= 0 && item.discount <= item.price * item.qty;

// Totals for the screen. A discount that is not valid yet counts as zero until it is corrected.
export function previewInvoice(draft, shopState) {
  const lines = draft.items.map((item) => ({ ...item, discount: isValidDiscount(item) ? item.discount : 0 }));
  const isInterState = Boolean(draft.delivery_state_code) && draft.delivery_state_code !== shopState;
  return { ...calculateInvoice(lines, isInterState), isInterState };
}

export const toRequest = (draft, total) => ({
  request_id: draft.request_id,
  replaces: draft.replaces?.id,
  customer: draft.customer,
  delivery_state_code: draft.delivery_state_code,
  items: draft.items.map(({ barcode, qty, discount }) => ({ barcode, qty, discount })),
  expected_total: total,
});

export function checkDraft(draft, total, maxDiscount) {
  const result = invoiceSchema.safeParse(toRequest(draft, total));
  const errors = {};
  result.error?.issues.forEach((issue) => { errors[issue.path.join('.')] ??= issue.message; });
  draft.items.forEach((item, index) => {
    const limit = Math.floor((item.price * item.qty * maxDiscount) / 10000);
    if (item.discount > limit) errors[`items.${index}.discount`] ??= `Highest discount: ${formatRupees(limit)}`;
  });
  return { errors, isValid: Object.keys(errors).length === 0, values: result.data };
}

// The bill as it will look, before it has a number.
export const toPreviewInvoice = ({ draft, values, lines, totals, settings }) => ({
  status: 'active', invoice_no: 'Preview', created_at: new Date(), shop: settings, lines, totals,
  replaces_no: draft.replaces?.no, customer: values.customer, supply_state_code: draft.delivery_state_code || settings.state_code,
});
