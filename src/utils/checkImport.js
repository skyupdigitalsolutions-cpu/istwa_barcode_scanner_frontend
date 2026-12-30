import { MAX_LABELS, newSareeSchema, sellingPriceFor } from '#shared';
import { formatPercent, toHundredths } from './numbers.js';
import { readRows, toMoney, toText } from './readRows.js';

const COLUMNS = {
  sareename: 'name', name: 'name', sellingprice: 'price', price: 'price', purchaseprice: 'purchase_price', costprice: 'purchase_price', mrp: 'mrp', hsncode: 'hsn', hsn: 'hsn',
  gst: 'gst_bp', gstrate: 'gst_bp', fabric: 'fabric', colour: 'colour', color: 'colour', designcode: 'sku', sku: 'sku',
  stickers: 'stickers', stock: 'stock', stockpieces: 'stock', pieces: 'stock',
};
const REQUIRED = { name: 'Saree name', price: 'Selling price', hsn: 'HSN code', gst_bp: 'GST %', fabric: 'Fabric', stock: 'Stock' };


// Accepts 5, "5%" and Excel's own percent cells, which arrive as 0.05.
function toGst(cell, rates) {
  const value = toHundredths(toText(cell).replace('%', ''));
  const asPercentCell = Math.round(value * 100);
  return !rates.includes(value) && rates.includes(asPercentCell) ? asPercentCell : value;
}

// Without a selling price, the margin from Settings is used.
function toSaree(cells, rates, margins) {
  const cost = toMoney(cells.purchase_price);
  return {
    name: toText(cells.name), sku: toText(cells.sku), hsn: toText(cells.hsn), fabric: toText(cells.fabric),
    colour: toText(cells.colour), purchase_price: cost, price: toMoney(cells.price) ?? sellingPriceFor(cost, margins) ?? undefined,
    mrp: toMoney(cells.mrp), gst_bp: toGst(cells.gst_bp, rates),
    stock: toText(cells.stock) === '' ? undefined : Number(toText(cells.stock)),
  };
}

function toStickers(cell) {
  const text = toText(cell);
  if (text === '') return 1;
  const count = Number(text);
  return Number.isInteger(count) && count >= 0 && count <= MAX_LABELS ? count : null;
}

function checkRow(row, rates, seen) {
  const result = newSareeSchema.safeParse(row.values);
  const problems = result.success ? [] : [...new Set(result.error.issues.map((issue) => issue.message))];
  if (result.success && !rates.includes(row.values.gst_bp)) {
    problems.push(`GST must be one of: ${rates.map(formatPercent).join(', ')} (see Settings)`);
  }
  if (row.stickers === null) problems.push(`Stickers must be a whole number from 0 to ${MAX_LABELS}`);

  const marks = [['Same saree as', JSON.stringify({ ...row.values, stock: undefined }).toLowerCase()],
    ...(row.values.sku ? [['Same design code as', `sku:${row.values.sku.toUpperCase()}`]] : [])];
  const repeat = marks.find(([, mark]) => seen.has(mark));
  if (repeat) problems.push(`${repeat[0]} row ${seen.get(repeat[1])}`);
  marks.forEach(([, mark]) => seen.has(mark) || seen.set(mark, row.number));
  return { ...row, saree: result.data, problems };
}

// Turns the sheet into sarees and lists what is wrong in each row, in plain words.
export function checkImport(table, rates, margins) {
  const seen = new Map();
  return readRows(table, COLUMNS, REQUIRED).map(({ number, cells }) =>
    checkRow({ number, values: toSaree(cells, rates, margins), stickers: toStickers(cells.stickers) }, rates, seen));
}
