import { IMPORT_MAX_ROWS, MAX_LABELS, sareeSchema } from '#shared';
import { formatPercent, toHundredths } from './numbers.js';

const COLUMNS = {
  sareename: 'name', name: 'name', sellingprice: 'price', price: 'price', mrp: 'mrp', hsncode: 'hsn', hsn: 'hsn',
  gst: 'gst_bp', gstrate: 'gst_bp', fabric: 'fabric', colour: 'colour', color: 'colour', designcode: 'sku', sku: 'sku',
  stickers: 'stickers',
};
const REQUIRED = { name: 'Saree name', price: 'Selling price', hsn: 'HSN code', gst_bp: 'GST %' };

const toText = (cell) => (cell === null || cell === undefined ? '' : String(cell).trim());
const toKey = (heading) => COLUMNS[toText(heading).toLowerCase().replace(/[^a-z]/g, '')];
const toMoney = (cell) => toHundredths(toText(cell).replace(/^(₹|rs\.?)\s*/i, ''));

// Accepts 5, "5%" and Excel's own percent cells, which arrive as 0.05.
function toGst(cell, rates) {
  const value = toHundredths(toText(cell).replace('%', ''));
  const asPercentCell = Math.round(value * 100);
  return !rates.includes(value) && rates.includes(asPercentCell) ? asPercentCell : value;
}

const toSaree = (cells, rates) => ({
  name: toText(cells.name), sku: toText(cells.sku), hsn: toText(cells.hsn), fabric: toText(cells.fabric),
  colour: toText(cells.colour), price: toMoney(cells.price), mrp: toMoney(cells.mrp), gst_bp: toGst(cells.gst_bp, rates),
});

function toStickers(cell) {
  const text = toText(cell);
  if (text === '') return 1;
  const count = Number(text);
  return Number.isInteger(count) && count >= 0 && count <= MAX_LABELS ? count : null;
}

function checkRow(row, rates, seen) {
  const result = sareeSchema.safeParse(row.values);
  const problems = result.success ? [] : [...new Set(result.error.issues.map((issue) => issue.message))];
  if (result.success && !rates.includes(row.values.gst_bp)) {
    problems.push(`GST must be one of: ${rates.map(formatPercent).join(', ')} (see Settings)`);
  }
  if (row.stickers === null) problems.push(`Stickers must be a whole number from 0 to ${MAX_LABELS}`);

  const marks = [['Same saree as', JSON.stringify(row.values).toLowerCase()],
    ...(row.values.sku ? [['Same design code as', `sku:${row.values.sku.toUpperCase()}`]] : [])];
  const repeat = marks.find(([, mark]) => seen.has(mark));
  if (repeat) problems.push(`${repeat[0]} row ${seen.get(repeat[1])}`);
  marks.forEach(([, mark]) => seen.has(mark) || seen.set(mark, row.number));
  return { ...row, saree: result.data, problems };
}

// Turns the sheet into sarees and lists what is wrong in each row, in plain words.
export function checkImport(table, rates) {
  const headingAt = table.findIndex((cells) => cells.some((cell) => toText(cell) !== ''));
  if (headingAt === -1) throw 'This file is empty. Download the Excel sheet, fill it, and choose it here.';
  const keys = table[headingAt].map(toKey);
  const missing = Object.keys(REQUIRED).filter((key) => !keys.includes(key)).map((key) => REQUIRED[key]);
  if (missing.length > 0) throw `These columns are missing: ${missing.join(', ')}. Use the headings from the Excel sheet.`;

  const rows = table.slice(headingAt + 1)
    .map((cells, index) => ({ cells, number: headingAt + index + 2 }))
    .filter(({ cells }) => cells.some((cell) => toText(cell) !== ''));
  if (rows.length === 0) throw 'There are no sarees in this file yet.';
  if (rows.length > IMPORT_MAX_ROWS) throw `This file has ${rows.length} sarees. Import at most ${IMPORT_MAX_ROWS} at once.`;

  const seen = new Map();
  return rows.map(({ cells, number }) => {
    const byKey = Object.fromEntries(keys.map((key, index) => [key, cells[index]]));
    return checkRow({ number, values: toSaree(byKey, rates), stickers: toStickers(byKey.stickers) }, rates, seen);
  });
}
