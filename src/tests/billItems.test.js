import { invoiceTotalRows, lineTitle } from '#shared';
import { expect, test } from 'vitest';
import { createDraft, draftReducer, EMPTY_CUSTOMER } from '../hooks/invoiceDraft.js';
import { completeBarcode } from '../utils/completeBarcode.js';
import { checkDraft } from '../utils/invoiceDraftRules.js';
import { formatShortDate } from '../utils/formatDate.js';

test('a short barcode number is completed', () => {
  for (const typed of ['SIL-1', 'sil001', 'ist sil 001', 'IST/SIL/001', ' ist-sil-001 ']) expect(completeBarcode(typed)).toBe('IST-SIL-001');
  expect(completeBarcode('COT-1000')).toBe('IST-COT-1000');
  expect(completeBarcode('IST-1')).toBe('IST-1');
  expect(completeBarcode('8901234567890')).toBe('8901234567890');
});

test('"Saree -" stands before the name once', () => {
  expect(lineTitle({ name: 'Kanchipuram Pure Silk' })).toBe('Saree - Kanchipuram Pure Silk');
  expect(lineTitle({ name: 'Cotton Saree' })).toBe('Cotton Saree');
  expect(lineTitle({ name: 'Blouse', is_saree: false })).toBe('Blouse');
});

test('items typed by hand are sent without a barcode', () => {
  const values = { name: 'Fall', price: 10000, hsn: '', is_saree: false, qty: 2 };
  let draft = draftReducer({ ...createDraft(), customer: { ...EMPTY_CUSTOMER, name: 'Sita', phone: '9000000099' } }, { type: 'add-manual', values });
  draft = draftReducer(draft, { type: 'add-manual', values });
  const { values: request, isValid } = checkDraft(draft, 40000, 1000);
  expect(isValid).toBe(true);
  expect(request.items).toHaveLength(2);
  expect(request.items[0]).toMatchObject({ manual: { name: 'Fall', price: 10000, is_saree: false }, qty: 2 });
  expect(request.items[0]).not.toHaveProperty('barcode');
});

test('the invoice date has dashes', () => {
  expect(formatShortDate('2026-12-31T07:00:00Z')).toBe('31-12-2026');
  expect(formatShortDate('2026-01-04T20:00:00Z')).toBe('05-01-2026');
});

test('an earlier bill without GST still has no tax rows', () => {
  const lines = [{ price: 100000, qty: 2, discount: 5000, gst_bp: 0, amount: 195000, taxable: 195000, cgst: 0, sgst: 0, igst: 0 }];
  const rows = invoiceTotalRows({ lines, totals: { taxable: 195000, round_off: 0 }, isInterState: false, gstAdded: false, withGst: false });
  expect(rows).toEqual([['Subtotal', 200000], ['Discount', 5000]]);
});
