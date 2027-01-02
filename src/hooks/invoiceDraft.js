import { billName, indianDate, indianToday, isWithGst, NOT_RECORDED, withDashes } from '#shared';
import { createId } from '../utils/createId.js';
import { stockFor } from '../utils/stock.js';

export const EMPTY_CUSTOMER = { name: '', phone: '', gstin: '', address: '', state_code: '' };

export const PAID = 'paid';
export const PENDING = 'pending';
export const createPaymentRow = () => ({ method: 'cash', amount: undefined, date: indianToday(), received_by: '' });

// gst_bp is one rate for the whole bill, null until someone chooses it.
// gst_added is set only for a bill that is being corrected: it keeps its way of adding GST.
// send_whatsapp is null until someone ticks or unticks it. Until then the choice in Settings is used.
// returned has the pieces that a corrected bill gives back to the stock, by barcode.
// round_off is null until someone changes it for this bill. Until then the choice in Settings is used.
export const createDraft = () => ({
  request_id: createId(), items: [], customer: EMPTY_CUSTOMER, delivery_state_code: '', follow_up: null, send_whatsapp: null, last: null, replaces: null, returned: null,
  gst_bp: null, gst_added: null, round_off: null, payment: { status: PAID, rows: [createPaymentRow()] },
});

function oldPayments({ status, payments = [] }) {
  const rows = payments.filter(({ method }) => method !== NOT_RECORDED).map((payment) => ({ method: payment.method,
    amount: payment.amount, date: payment.date ?? indianDate(payment.at), received_by: payment.received_by ?? '' }));
  return { status: status === 'pending' ? PENDING : PAID, rows: rows.length > 0 || status === 'pending' ? rows : [createPaymentRow()] };
}

const toItem = (saree, returned) => ({ barcode: saree.barcode, name: saree.name, price: saree.price,
  gst_bp: saree.gst_bp, hsn: saree.hsn, photo_key: saree.photo_key, stock: stockFor(returned, saree) });

// Items of a bill that is being corrected keep their old price.
const update = (item, saree, returned) => ({ ...item, ...(item.fixed ? { stock: stockFor(returned, saree) } : toItem(saree, returned)) });

// An item typed by hand has no barcode, so it gets a key of its own in the draft.
const manualKey = () => `manual-${createId()}`;

export const invoiceToDraft = (invoice) => ({
  ...createDraft(),
  replaces: { id: invoice._id, no: billName(invoice) },
  returned: Object.fromEntries(invoice.lines.filter((line) => !line.manual).map((line) => [withDashes(line.barcode), line.stock_counted ? line.qty : null])),
  round_off: invoice.rounded ?? true,
  gst_added: invoice.gst_added ?? false,
  payment: oldPayments(invoice),
  items: invoice.lines.map((line) => ({ barcode: line.manual ? manualKey() : withDashes(line.barcode),
    ...(line.manual && { manual: true, is_saree: line.is_saree }), name: line.name, price: line.price,
    // An old bill without GST gets the usual rate when it is corrected.
    gst_bp: isWithGst(invoice) ? line.gst_bp : undefined,
    hsn: line.hsn, qty: line.qty, discount: line.discount, fixed: true })),
  customer: { ...EMPTY_CUSTOMER, ...invoice.customer },
  delivery_state_code: invoice.supply_state_code === invoice.shop.state_code ? '' : invoice.supply_state_code,
});

function addSaree(draft, saree, qty = 1) {
  const found = draft.items.find((item) => item.barcode === saree.barcode);
  const items = found
    ? draft.items.map((item) => (item === found
      ? { ...update(item, saree, draft.returned), qty: Math.min(item.qty + qty, 999) } : item))
    : [...draft.items, { ...toItem(saree, draft.returned), qty, discount: 0, discount_type: 'amount' }];
  return { ...draft, items, last: { barcode: saree.barcode, at: createId() } };
}

function addManual(draft, values) {
  const barcode = manualKey();
  return { ...draft, items: [...draft.items, { ...values, barcode, manual: true, discount: 0, discount_type: 'amount' }], last: { barcode, at: createId() } };
}

export function draftReducer(draft, action) {
  switch (action.type) {
    case 'add': return addSaree(draft, action.saree, action.qty);
    case 'add-manual': return addManual(draft, action.values);
    case 'change': return { ...draft, items: draft.items.map((item) =>
      (item.barcode === action.barcode ? { ...item, ...action.values } : item)) };
    case 'remove': return { ...draft, items: draft.items.filter((item) => item.barcode !== action.barcode) };
    case 'refresh': return { ...draft, items: draft.items.map((item) => {
      const saree = action.sarees.find((s) => s.barcode === item.barcode);
      return saree ? update(item, saree, draft.returned) : item;
    }) };
    // Only the changed fields of the customer are given, so two fields filled in at the same moment (autofill) are both kept.
    case 'details': return { ...draft, ...action.values, customer: { ...draft.customer, ...action.values.customer } };
    case 'new-request': return { ...draft, request_id: createId() };
    case 'clear': return createDraft();
    default: return draft;
  }
}
