import { expect, test } from 'vitest';
import { amountInWords, calculateInvoice, isValidGstin, receiveSchema } from '#shared';
import { createDraft, createPaymentRow, draftReducer, invoiceToDraft, PENDING } from '../hooks/invoiceDraft.js';
import { shortMoney, toChart } from '../utils/salesChart.js';
import { cn } from '../utils/cn.js';
import { checkPurchases } from '../utils/checkPurchases.js';
import { checkImport } from '../utils/checkImport.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';
import { checkTotals, costOf, toReceiptForm, toReceiveRequest, toSavedSarees } from '../utils/receiptForm.js';
import { checkDraft, previewInvoice } from '../utils/invoiceDraftRules.js';
import { fromHundredths, toHundredths } from '../utils/numbers.js';

const silk = { barcode: 'IST-SIL-001', name: 'Silk', price: 250000, gst_bp: 500, stock: 9 };
const add = (draft, saree) => draftReducer(draft, { type: 'add', saree });

const customer = { ...createDraft().customer, name: 'Asha', phone: '9000000099' };
const newDraft = () => ({ ...createDraft(), customer });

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
  expect(amountInWords(10050)).toBe('Rupees One Hundred and Fifty Paise Only');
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

test('GST can be added on top of the price', () => {
  const { totals } = calculateInvoice([{ price: 101500, qty: 1, discount: 0, gst_bp: 500 }], false, { gstAdded: true });
  expect(totals).toEqual({ taxable: 101500, cgst: 2538, sgst: 2538, igst: 0, round_off: 24, total: 106600 });
  const draft = { ...add(createDraft(), silk), gst_added: true };
  expect(previewInvoice(draft, '27').totals.total).toBe(262500);
});

test('GST is worked out on the total, not on every item', () => {
  const items = Array.from({ length: 7 }, () => ({ price: 10003, qty: 1, discount: 0, gst_bp: 500 }));
  const { lines, totals } = calculateInvoice(items, true, { roundOff: false });
  expect(totals.igst).toBe(Math.round((70021 * 500) / 10500));
  expect(lines.reduce((sum, line) => sum + line.igst, 0)).toBe(totals.igst);
  const mixed = calculateInvoice([...items, { price: 50000, qty: 1, discount: 0, gst_bp: 1800 }], false).totals;
  expect(mixed.cgst).toBe(Math.round((70021 * 250) / 10500) + Math.round((50000 * 900) / 11800));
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
  expect(checkDraft({ ...draft, customer }, 5000000, 1000).errors['customer.address']).toMatch(/required/);
  const discounted = draftReducer(add(createDraft(), silk), { type: 'change', barcode: silk.barcode, values: { discount: 25001 } });
  expect(checkDraft(discounted, 224999, 1000).errors['items.0.discount']).toBe('Highest discount: ₹250.00 (10%)');
});

test('a bill cannot have more pieces than the stock', () => {
  const draft = add(add(createDraft(), { ...silk, stock: 1 }), { ...silk, stock: 1 });
  expect(checkDraft(draft, 500000, 1000).errors['items.0.qty']).toBe('Only 1 in stock');
  const notCounted = add(newDraft(), { ...silk, stock: undefined });
  expect(checkDraft(notCounted, 250000, 1000).isValid).toBe(true);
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

test('import understands Excel values, explains problems and works out the selling price', () => {
  const heads = ['Saree name *', 'Purchase price *', 'HSN code', 'GST % *', 'MRP', 'Fabric', 'Colour', 'Design code', 'Stickers', 'Stock *', 'Selling price', 'Region'];
  const margins = [{ from: 0, to: 2000000, type: 'percent', value: 4000 }];
  const rows = checkImport([heads,
    ['Silk', 617, 5007, 5, 28000, 'Silk', 'Red', 'ks-1', 10, 25, 99, 'Gadwal'],
    ['Cotton', '₹2,499.50', '5208', '5%', null, 'Cotton', null, null, null, 3, null, 'Chirala'],
    ['Percent cell', 1000, '5208', 0.05, null, 'Linen', null, null, null, 0, null, 'Bhagalpur'],
    [null, null, null, null],
    ['', 'abc', '50', 12, null, '12', null, null, null, 1.5],
    ['Other', 900, '5208', 5, 800, 'Net', '', 'KS-1', 1.5, 1, null, 'Surat'],
    ['Cotton', '2499.5', '5208', 5, null, 'Cotton', null, null, null, 8, null, 'Chirala'],
    ['No margin', 30000, '5208', 5, null, 'Silk', null, null, null, 1, null, 'Gadwal']], margins);
  expect(rows.slice(0, 3).map((row) => [row.saree.purchase_price, row.selling, row.stickers, row.problems.length]))
    .toEqual([[61700, 86400, 10, 0], [249950, 350000, 1, 0], [100000, 140000, 1, 0]]);
  expect(rows[0].saree).toMatchObject({ hsn: '5007', region: 'Gadwal' });
  expect(checkImport([heads, ['Silk', 617, 5007, 5, null, 'Silk', null, null, null, 1]], [{ ...margins[0], mrp_type: 'amount', mrp_value: 10000 }])[0].mrp).toBe(96400);
  expect(rows[0].saree).not.toHaveProperty('price');
  expect(rows[0].saree).not.toHaveProperty('gst_bp');
  expect(rows[3].number).toBe(6);
  expect(rows[3].problems).toEqual(['Saree name is required', 'HSN must be 4, 6 or 8 digits',
    'Fabric needs at least 3 English letters, for the barcode', 'Region is required', 'Enter the purchase price', 'Enter the stock as a whole number']);
  expect(rows[4].problems).toEqual(['MRP is below the selling price of ₹1,260.00', 'Stickers must be a whole number from 0 to 500', 'Same design code as row 2']);
  expect(rows[5].problems).toEqual(['Same saree as row 3']);
  expect(rows[6].problems).toEqual(['No margin is set for ₹30,000.00. Add it in Settings first']);
  expect(() => checkImport([['Name', 'Purchase price']], [])).toThrow(expect.stringContaining('Fabric, Region, Stock'));
});

test('a bill being corrected keeps its old prices', () => {
  const invoice = { _id: 'a'.repeat(24), invoice_no: 'IST/2026-27/001', customer: { name: 'Asha', phone: '9000000099' }, supply_state_code: '27',
    shop: { state_code: '27' }, lines: [{ ...silk, hsn: '5007', qty: 2, discount: 0 }] };
  let draft = add(invoiceToDraft(invoice), { ...silk, price: 999900 });
  draft = draftReducer(draft, { type: 'refresh', sarees: [{ ...silk, price: 999900 }] });
  expect(draft.items).toMatchObject([{ qty: 3, price: 250000 }]);
  expect(draft.customer).toMatchObject({ name: 'Asha', gstin: '' });
  expect(checkDraft(draft, 750000, 1000).values.replaces).toBe(invoice._id);
});

test('a discount in percent follows the quantity', () => {
  const draft = draftReducer(add(add(newDraft(), silk), silk), { type: 'change', barcode: silk.barcode, values: { discount_type: 'percent', percent: 1000 } });
  expect(previewInvoice(draft, '27').lines[0].amount).toBe(450000);
  const { values, isValid } = checkDraft(draft, 450000, 1000);
  expect(isValid).toBe(true);
  expect(values.items[0]).toEqual({ barcode: silk.barcode, qty: 2, discount: 50000, gst_bp: 500 });
  expect(values.payments).toMatchObject([{ method: 'cash', amount: 450000 }]);
});

test('two payment methods share the total, and round off can be switched off', () => {
  const upi = { ...createPaymentRow(), method: 'upi', amount: 100000 };
  const draft = { ...add(newDraft(), { ...silk, price: 250050 }), round_off: false };
  expect(previewInvoice(draft, '27').totals.total).toBe(250050);
  draft.payment.rows.push(upi);
  expect(checkDraft(draft, 250050, 1000).values.payments.map((p) => p.amount)).toEqual([150050, 100000]);
  upi.amount = 300000;
  expect(checkDraft(draft, 250050, 1000).errors.payments).toMatch(/more than the total/);
});

test('every bill needs the name and mobile number of the customer', () => {
  const draft = add(createDraft(), silk);
  const { errors, isValid } = checkDraft({ ...draft, follow_up: { date: '', note: '' } }, 250000, 1000);
  expect(isValid).toBe(false);
  expect(Object.keys(errors).sort()).toEqual(['customer.name', 'customer.phone', 'follow_up.date']);
  expect(checkDraft({ ...draft, customer: { ...draft.customer, name: 'Asha', phone: '12345' } }, 250000, 1000).errors['customer.phone']).toMatch(/10-digit/);
  expect(checkDraft({ ...draft, customer }, 250000, 1000).isValid).toBe(true);
});

test('a pending sale is less than the total', () => {
  const draft = { ...add(newDraft(), silk), payment: { status: PENDING, rows: [] } };
  expect(checkDraft(draft, 250000, 1000)).toMatchObject({ isValid: true, values: { payments: [] } });
  draft.payment.rows = [{ ...createPaymentRow(), amount: 250000 }];
  expect(checkDraft(draft, 250000, 1000).errors.payments).toMatch(/full amount/);
});

test('purchase import understands Indian dates and repeats', () => {
  const rows = checkPurchases([['Purchase date *', 'Saree code *', 'Pieces *', 'Purchase price', 'Supplier', 'Purchase invoice no.', 'Note'],
    [new Date('2026-12-13T00:00:00Z'), 'IST-COT-001', 8, 617, 'SS', 'SS/26-27/1858', null],
    ['13-12-2026', 'IST-COT-001', 8, 617, 'SS', 'SS/26-27/1858', ''],
    ['7.1.2026', 'ks-1', '4'], ['27-Dec-2025', 'KS-1', 0], ['31-02-2026', '', 1.5], ['1/1/2999', 'KS-1', 1]]);
  expect(rows[0].purchase).toMatchObject({ date: '2026-12-13', qty: 8, price: 61700 });
  expect(rows[1].problems[0]).toMatch(/Same purchase as row 2/);
  expect(rows[2].purchase).toEqual({ date: '2026-01-07', code: 'KS-1', qty: 4 });
  expect(rows[3]).toMatchObject({ values: { date: '2025-12-27' }, problems: ['Pieces must be at least 1'] });
  expect(rows[4].problems).toEqual(['Choose a valid date', 'Saree code is required', 'Pieces must be a whole number']);
  expect(rows[5].problems).toEqual(['The date cannot be in the future']);
});

test('the sales chart has every day, and months for a long time', () => {
  const day = (date, sales) => ({ date, sales, bills: 1, pieces: 2, collected: sales });
  const week = toChart([day('2026-12-30', 164200)], { from: '2026-12-24', to: '2026-12-30' });
  expect(week.bars.map((bar) => bar.sales)).toEqual([0, 0, 0, 0, 0, 0, 164200]);
  expect(week.top).toBe(200000);
  const year = toChart([day('2026-04-01', 100), day('2026-04-30', 200), day('2026-12-30', 50)], { from: '2026-04-01', to: '2026-12-30' });
  expect(year).toMatchObject({ isMonthly: true, bars: { length: 9 } });
  expect(year.bars[0]).toMatchObject({ sales: 300, bills: 2 });
  expect(toChart([], { from: '2026-12-30', to: '2026-12-30' }).top).toBe(0);
  expect([250000, 15000000, 9900].map(shortMoney)).toEqual(['₹2.5K', '₹1.5L', '₹99']);
});

const receipt = { supplier: 'Reena', invoice_no: '26-27/472', date: '2026-12-26', gst_percent: 5, total_pieces: 25, amount: 1364000,
  rows: [{ saree: null, name: 'Maha Pattu', fabric: 'Silk', hsn: '540752', qty: 17, price: 52000 }, { saree: { _id: 'a'.repeat(24), name: 'Riya' }, name: 'Riya Soft', fabric: '', hsn: '', qty: 8, price: 60000 }] };

test('a checked receipt becomes new sarees and stock, with or without GST in the price', () => {
  const form = toReceiptForm(receipt);
  form.rows[0].region = 'Gadwal';
  const { rows } = receiveSchema.parse(toReceiveRequest(form));
  expect(rows).toEqual([{ name: 'Maha Pattu', region: 'Gadwal', fabric: 'Silk', hsn: '540752', qty: 17, price: 52000 }, { saree_id: 'a'.repeat(24), name: 'Riya', qty: 8, price: 60000 }]);
  expect(toReceiveRequest({ ...form, add_gst: true })).toMatchObject({ gst_bp: 500, add_gst: true, rows: [{ price: 52000 }, {}] });
  expect([true, false].map((choice) => costOf(52000, { ...form, add_gst: choice }))).toEqual([54600, 52000]);
});

test('receipt rows are compared with the printed total', () => {
  expect(checkTotals(receipt.rows, receipt, 500)).toMatchObject({ problems: [], amount: 1364000, gst: 68200 });
  expect(checkTotals(receipt.rows.slice(1), receipt).problems).toHaveLength(2);
  expect(checkTotals([{ qty: undefined, price: undefined }], { total_pieces: null, amount: null })).toMatchObject({ pieces: 0, amount: 0, isChecked: false });
});

test('a new price needs stickers for all pieces in stock', () => {
  const saree = { _id: 'x', name: 'Riya', price: 90000, stock: 20 };
  expect(toSavedSarees([{ saree, qty: 3, is_new: false, old_selling_price: 80000 }])).toMatchObject([{ stickers: 20, isRepriced: true }]);
  expect(toSavedSarees([{ saree, qty: 3, is_new: true, old_selling_price: 90000 }, { saree, qty: 2, is_new: false }])).toMatchObject([{ stickers: 5, isRepriced: false }]);
});

test('known server problems keep their own message', () => {
  expect(getErrorMessage({ response: { status: 503, data: { code: 'RECEIPT_NOT_SET_UP', message: 'Not set up' } } })).toBe('Not set up');
});
