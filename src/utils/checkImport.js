import { formatRupees, MAX_LABELS, mrpFor, newSareeSchema, sellingPriceFor } from '#shared';
import { readRows, toMoney, toText } from './readRows.js';

const COLUMNS = {
  sareename: 'name', name: 'name', purchaseprice: 'purchase_price', costprice: 'purchase_price', mrp: 'mrp', hsncode: 'hsn', hsn: 'hsn',
  region: 'region', fabric: 'fabric', colour: 'colour', color: 'colour', designcode: 'sku', sku: 'sku',
  stickers: 'stickers', stock: 'stock', stockpieces: 'stock', pieces: 'stock',
};
const REQUIRED = { name: 'Saree name', purchase_price: 'Purchase price', fabric: 'Fabric', region: 'Region', stock: 'Stock' };

function toSaree(cells) {
  return {
    name: toText(cells.name), sku: toText(cells.sku), hsn: toText(cells.hsn), fabric: toText(cells.fabric),
    region: toText(cells.region), colour: toText(cells.colour), purchase_price: toMoney(cells.purchase_price),
    mrp: toMoney(cells.mrp),
    stock: toText(cells.stock) === '' ? undefined : Number(toText(cells.stock)),
  };
}

function toStickers(cell) {
  const text = toText(cell);
  if (text === '') return 1;
  const count = Number(text);
  return Number.isInteger(count) && count >= 0 && count <= MAX_LABELS ? count : null;
}

function checkRow(row, seen) {
  const { selling, values: { purchase_price: cost, mrp } } = row;
  const result = newSareeSchema.safeParse(row.values);
  const problems = result.success ? [] : [...new Set(result.error.issues.map((issue) => issue.message))];
  if (selling === null && Number.isInteger(cost) && cost >= 100) problems.push(`No margin is set for ${formatRupees(cost)}. Add it in Settings first`);
  if (selling !== null && mrp < selling) problems.push(`MRP is below the selling price of ${formatRupees(selling)}`);
  if (row.stickers === null) problems.push(`Stickers must be a whole number from 0 to ${MAX_LABELS}`);

  const marks = [['Same saree as', JSON.stringify({ ...row.values, stock: undefined }).toLowerCase()],
    ...(row.values.sku ? [['Same design code as', `sku:${row.values.sku.toUpperCase()}`]] : [])];
  const repeat = marks.find(([, mark]) => seen.has(mark));
  if (repeat) problems.push(`${repeat[0]} row ${seen.get(repeat[1])}`);
  marks.forEach(([, mark]) => seen.has(mark) || seen.set(mark, row.number));
  return { ...row, saree: result.data, problems };
}

// Turns the sheet into sarees and lists what is wrong in each row, in plain words.
export function checkImport(table, margins) {
  const seen = new Map();
  return readRows(table, COLUMNS, REQUIRED).map(({ number, cells }) => {
    const values = toSaree(cells);
    const selling = sellingPriceFor(values.purchase_price, margins);
    return checkRow({ number, values, selling, mrp: values.mrp ?? mrpFor(values.purchase_price, selling, margins), stickers: toStickers(cells.stickers) }, seen);
  });
}
