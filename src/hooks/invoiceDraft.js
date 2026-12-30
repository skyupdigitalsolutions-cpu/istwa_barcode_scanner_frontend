import { createId } from '../utils/createId.js';

export const EMPTY_CUSTOMER = { name: '', phone: '', gstin: '', address: '', state_code: '' };

export const createDraft = () => ({
  request_id: createId(), items: [], customer: EMPTY_CUSTOMER, delivery_state_code: '', last: null, replaces: null,
});

const toItem = (saree) => ({ barcode: saree.barcode, name: saree.name, price: saree.price,
  gst_bp: saree.gst_bp, hsn: saree.hsn, photo_key: saree.photo_key });

// Items of a bill that is being corrected keep their old price.
const update = (item, saree) => (item.fixed ? item : { ...item, ...toItem(saree) });

export const invoiceToDraft = (invoice) => ({
  ...createDraft(),
  replaces: { id: invoice._id, no: invoice.invoice_no },
  items: invoice.lines.map((line) => ({ barcode: line.barcode, name: line.name, price: line.price, gst_bp: line.gst_bp,
    hsn: line.hsn, qty: line.qty, discount: line.discount, fixed: true })),
  customer: { ...EMPTY_CUSTOMER, ...invoice.customer },
  delivery_state_code: invoice.supply_state_code === invoice.shop.state_code ? '' : invoice.supply_state_code,
});

function addSaree(draft, saree) {
  const found = draft.items.find((item) => item.barcode === saree.barcode);
  const items = found
    ? draft.items.map((item) => (item === found
      ? { ...update(item, saree), qty: Math.min(item.qty + 1, 999) } : item))
    : [...draft.items, { ...toItem(saree), qty: 1, discount: 0 }];
  return { ...draft, items, last: { barcode: saree.barcode, at: createId() } };
}

export function draftReducer(draft, action) {
  switch (action.type) {
    case 'add': return addSaree(draft, action.saree);
    case 'change': return { ...draft, items: draft.items.map((item) =>
      (item.barcode === action.barcode ? { ...item, ...action.values } : item)) };
    case 'remove': return { ...draft, items: draft.items.filter((item) => item.barcode !== action.barcode) };
    case 'refresh': return { ...draft, items: draft.items.map((item) => {
      const saree = action.sarees.find((s) => s.barcode === item.barcode);
      return saree ? update(item, saree) : item;
    }) };
    case 'details': return { ...draft, ...action.values };
    case 'new-request': return { ...draft, request_id: createId() };
    case 'clear': return createDraft();
    default: return draft;
  }
}
