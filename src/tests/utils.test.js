import { expect, test } from 'vitest';
import { calculateInvoice, isValidGstin } from '#shared';
import { createDraft, draftReducer, invoiceToDraft } from '../hooks/invoiceDraft.js';
import { cn } from '../utils/cn.js';
import { checkImport } from '../utils/checkImport.js';
import { amountInWords } from '../utils/amountInWords.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';
import { checkDraft, previewInvoice } from '../utils/invoiceDraftRules.js';
import { fromHundredths, toHundredths } from '../utils/numbers.js';

const silk = { barcode: '1000000001', name: 'Silk', price: 250000, gst_bp: 500 };
const add = (draft, saree) => draftReducer(draft, { type: 'add', saree });

test('rupees to paise without decimal errors', () => {
  for (const [text, paise] of [['1.15', 115], ['2,500', 250000], ['10.55', 1055], ['4.35', 435], ['0', 0]]) {
    expect(toHundredths(text)).toBe(paise);
  }
  expect(Number.isInteger(toHundredths('1.155'))).toBe(false);
  expect(toHundredths('')).toBeUndefined();
  expect(fromHundredths(250050)).toBe('2500.5');
});

test('amount in Indian words', () => {
  expect(amountInWords(12345600)).toBe('Rupees One Lakh Twenty Three Thousand Four Hundred Fifty Six Only');
  expect(amountInWords(1000000000)).toBe('Rupees One Crore Only');
  expect(amountInWords(0)).toBe('Rupees Zero Only');
});

test('GST parts always add up to the total', () => {
  for (let price = 100; price < 300000; price += 1237) {
    for (const interState of [true, false]) {
      const { totals: t } = calculateInvoice([{ price, qty: 3, discount: 50, gst_bp: 1800 }], interState);
      expect(t.taxable + t.cgst + t.sgst + t.igst + t.round_off).toBe(t.total);
      expect(t.total % 100).toBe(0);
    }
  }
});

test('scanning again adds one, and prices can be refreshed', () => {
  let draft = add(add(createDraft(), silk), silk);
  expect(draft.items).toHaveLength(1);
  expect(draft.items[0].qty).toBe(2);
  draft = draftReducer(draft, { type: 'refresh', sarees: [{ ...silk, price: 300000 }] });
  expect(previewInvoice(draft, '27').totals.total).toBe(600000);
});

test('large bills need customer details, and discounts have a limit', () => {
  const draft = add(createDraft(), { ...silk, price: 5000000 });
  expect(checkDraft(draft, 5000000, 1000).errors['customer.name']).toMatch(/required/);
  const discounted = draftReducer(add(createDraft(), silk), { type: 'change', barcode: silk.barcode, values: { discount: 25001 } });
  expect(checkDraft(discounted, 224999, 1000).errors['items.0.discount']).toBe('Highest discount: ₹250.00');
});

test('GSTIN check digit', () => {
  expect(isValidGstin('27AAPFU0939F1ZV')).toBe(true);
  expect(isValidGstin('27AAPFU0939F1ZA')).toBe(false);
});

test('server problems never show technical text', () => {
  expect(getErrorMessage({ response: { status: 502, data: '<html>' } })).toBe('Something went wrong. Please try again.');
  expect(getErrorMessage({ response: { status: 500, data: { message: 'x', reference: 'ab12' } } })).toMatch(/code: ab12$/);
});

test('label font size is kept beside a text colour', () => {
  expect(cn('text-label text-black')).toBe('text-label text-black');
  expect(cn('px-4', 'px-2')).toBe('px-2');
});

test('import understands Excel values and explains problems', () => {
  const heads = ['Saree name *', 'Selling price *', 'HSN code *', 'GST % *', 'MRP', 'Fabric', 'Colour', 'Design code', 'Stickers'];
  const rows = checkImport([heads,
    ['Silk', 24500, 5007, 5, 28000, 'Silk', 'Red', 'ks-1', 10],
    ['Cotton', '₹2,499.50', '5208', '5%', null, null, null, null, null],
    ['Percent cell', 1000, '5208', 0.05],
    [null, null, null, null],
    ['', 'abc', '50', 12],
    ['Other', 900, '5208', 5, 800, '', '', 'KS-1', 1.5],
    ['Wrong rate', 900, '5208', 12],
    ['Cotton', '2499.5', '5208', 5]], [500, 1800]);
  expect(rows.slice(0, 3).map((row) => [row.saree.price, row.saree.gst_bp, row.stickers, row.problems.length]))
    .toEqual([[2450000, 500, 10, 0], [249950, 500, 1, 0], [100000, 500, 1, 0]]);
  expect(rows[0].saree.hsn).toBe('5007');
  expect(rows[3].number).toBe(6);
  expect(rows[3].problems).toEqual(['Saree name is required', 'Selling price must be a number', 'HSN must be 4, 6 or 8 digits']);
  expect(rows[4].problems).toEqual(['Selling price cannot be above MRP', 'Stickers must be a whole number from 0 to 500', 'Same design code as row 2']);
  expect(rows[5].problems[0]).toMatch(/GST must be one of: 5%, 18%/);
  expect(rows[6].problems).toEqual(['Same saree as row 3']);
  expect(() => checkImport([['Name', 'Price']], [500])).toThrow(expect.stringContaining('HSN code, GST %'));
});

test('a bill being corrected keeps its old prices', () => {
  const invoice = { _id: 'a'.repeat(24), invoice_no: 'IST/26-27/00001', customer: { name: 'Asha' }, supply_state_code: '27',
    shop: { state_code: '27' }, lines: [{ ...silk, hsn: '5007', qty: 2, discount: 0 }] };
  let draft = add(invoiceToDraft(invoice), { ...silk, price: 999900 });
  draft = draftReducer(draft, { type: 'refresh', sarees: [{ ...silk, price: 999900 }] });
  expect(draft.items).toMatchObject([{ qty: 3, price: 250000 }]);
  expect(draft.customer).toMatchObject({ name: 'Asha', phone: '' });
  expect(checkDraft(draft, 750000, 1000).values.replaces).toBe(invoice._id);
});
