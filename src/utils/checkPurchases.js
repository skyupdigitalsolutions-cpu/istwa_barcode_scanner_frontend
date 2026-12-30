import { purchaseSchema } from '#shared';
import { readRows, toMoney, toText } from './readRows.js';

const COLUMNS = {
  date: 'date', purchasedate: 'date', sareecode: 'code', barcode: 'code', productcode: 'code', designcode: 'code',
  pieces: 'qty', quantity: 'qty', quantitypurchased: 'qty', purchaseprice: 'price', unitpurchaseprice: 'price',
  supplier: 'supplier', purchaseinvoiceno: 'invoice_no', purchaseinvoicenumber: 'invoice_no', note: 'note', notes: 'note',
};
const REQUIRED = { date: 'Purchase date', code: 'Saree code', qty: 'Pieces' };
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

// Accepts Excel dates, 2026-12-30 and Indian dates: 30-12-2026, 30/12/2026, 30.12.2026, 30-Dec-2026.
export function toDay(cell) {
  if (cell instanceof Date) return Number.isNaN(cell.getTime()) ? '' : cell.toISOString().slice(0, 10);
  const text = toText(cell);
  const parts = /^(\d{1,2})[-/. ](\d{1,2}|[a-z]{3,9})[-/. ](\d{4})$/i.exec(text);
  if (!parts) return text;
  const [, day, month, year] = parts;
  const number = /^\d/.test(month) ? Number(month) : MONTHS.indexOf(month.slice(0, 3).toLowerCase()) + 1;
  return `${year}-${String(number).padStart(2, '0')}-${day.padStart(2, '0')}`;
}

const toPurchase = (cells) => ({
  date: toDay(cells.date), code: toText(cells.code), qty: toText(cells.qty) === '' ? undefined : Number(toText(cells.qty)),
  price: toMoney(cells.price), supplier: toText(cells.supplier), invoice_no: toText(cells.invoice_no), note: toText(cells.note),
});

export function checkPurchases(table) {
  const seen = new Map();
  return readRows(table, COLUMNS, REQUIRED).map(({ number, cells }) => {
    const values = toPurchase(cells);
    const result = purchaseSchema.safeParse(values);
    const problems = result.success ? [] : [...new Set(result.error.issues.map((issue) => issue.message))];
    const mark = JSON.stringify(values).toLowerCase();
    if (seen.has(mark)) problems.push(`Same purchase as row ${seen.get(mark)}. If it is a second one, write that in Note`);
    else seen.set(mark, number);
    return { number, values, purchase: result.data, problems };
  });
}
