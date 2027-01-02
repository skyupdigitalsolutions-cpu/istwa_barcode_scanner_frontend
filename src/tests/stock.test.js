import { expect, test } from 'vitest';
import { createDraft, draftReducer, invoiceToDraft } from '../hooks/invoiceDraft.js';
import { leftFor, tooManyMessage } from '../utils/stock.js';

const silk = { barcode: 'IST-SIL-001', name: 'Silk', price: 250000, hsn: '5007', gst_bp: 500 };
const add = (draft, saree) => draftReducer(draft, { type: 'add', saree });

test('name and mobile number filled in at the same moment are both kept', () => {
  const draft = [{ name: 'Asha' }, { phone: '9876543210' }].reduce((now, customer) => draftReducer(now, { type: 'details', values: { customer } }), createDraft());
  expect(draft.customer).toMatchObject({ name: 'Asha', phone: '9876543210', gstin: '' });
  expect(draftReducer(draft, { type: 'details', values: { round_off: false } }).customer).toEqual(draft.customer);
});

test('a bill cannot take more pieces than the stock', () => {
  const saree = { ...silk, stock: 3 };
  let draft = add(createDraft(), saree);
  expect(leftFor(draft, saree)).toBe(2);
  draft = draftReducer(draft, { type: 'change', barcode: saree.barcode, values: { qty: 3 } });
  expect([leftFor(draft, saree), tooManyMessage(draft, saree)]).toEqual([0, 'All 3 in stock of Silk are already in this bill.']);
  expect(leftFor(draft, { ...saree, stock: null })).toBe(Infinity);

  // A corrected bill gives its own 2 pieces back first.
  const line = { ...silk, qty: 2, discount: 0, stock_counted: true };
  const invoice = { _id: 'a'.repeat(24), invoice_no: 'IST/2026-27/001', customer: {}, supply_state_code: '27', shop: { state_code: '27' }, lines: [line] };
  const old = draftReducer(invoiceToDraft(invoice), { type: 'refresh', sarees: [{ ...silk, stock: 0 }] });
  expect(old.items[0]).toMatchObject({ qty: 2, stock: 2 });
  expect(leftFor(old, { ...silk, stock: 0 })).toBe(0);
  expect(leftFor(draftReducer(old, { type: 'remove', barcode: old.items[0].barcode }), { ...silk, barcode: old.items[0].barcode, stock: 0 })).toBe(2);
});
