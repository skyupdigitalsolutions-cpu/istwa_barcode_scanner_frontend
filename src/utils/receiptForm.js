import { formatRupees, gstOn, MAX_LABELS } from '#shared';
import { createId } from './createId.js';

export const EMPTY_ROW = { saree: null, name: '', region: '', fabric: '', hsn: '', qty: undefined, price: undefined };

export const toReceiptForm = (receipt) => ({
  id: createId(), date: receipt.date, supplier: receipt.supplier, invoice_no: receipt.invoice_no, add_gst: false,
  gst_bp: Math.round((receipt.gst_percent ?? 0) * 100) || undefined,
  rows: receipt.rows.map(({ saree, name, fabric, fabric_from, hsn, qty, price }) => ({ saree, name, region: '', fabric, hsn,
    fabric_guess: { fabric, from: fabric_from }, qty: qty ?? undefined, price: price ?? undefined })),
});

const GUESSES = { name: 'From the name', before: 'As before for this HSN. Please check.', hsn: 'From the HSN code. Please check.' };

// Says where a filled-in fabric comes from, until the person changes it.
export const guessText = ({ saree, fabric, fabric_guess: guess }) =>
  (!saree && fabric && guess?.fabric === fabric ? GUESSES[guess.from] : undefined);
export const needsRegion = (row) => !row.saree && !row.region?.trim();
export const mustCheckFabric = (row) => !row.saree && (!row.fabric?.trim() || (Boolean(guessText(row)) && row.fabric_guess.from !== 'name'));

// What one piece costs the shop: the price on the receipt, with GST when the person wants it.
export const costOf = (price, { add_gst: addGst, gst_bp: gstBp }) =>
  (addGst && Number.isInteger(price) ? price + gstOn(price, gstBp) : price);

export const toReceiveRequest = ({ rows, ...details }) => ({
  ...details,
  rows: rows.map(({ saree, name, region, fabric, hsn, qty, price }) => ({ qty, price,
    ...(saree ? { saree_id: saree._id, name: saree.name } : { name, region, fabric, hsn }) })),
});

const add = (rows, valueOf) => rows.reduce((sum, row) => sum + (valueOf(row) || 0), 0);

// Compares the rows with the totals printed on the receipt.
export function checkTotals(rows, receipt, gstBp) {
  const pieces = add(rows, (row) => row.qty);
  const amount = add(rows, (row) => row.qty * row.price);
  // Worked out for each row, as it is saved.
  const gst = add(rows, (row) => gstOn(row.qty * row.price, gstBp));
  const problems = [];
  if (receipt.total_pieces && receipt.total_pieces !== pieces) problems.push(`The receipt says ${receipt.total_pieces} pieces, but the rows have ${pieces}.`);
  // Small differences come from rounding.
  if (receipt.amount && Math.abs(receipt.amount - amount) > 100) problems.push(`The receipt says ${formatRupees(receipt.amount)} before GST, but the rows add up to ${formatRupees(amount)}.`);
  return { pieces, amount, gst, problems, isChecked: Boolean(receipt.total_pieces || receipt.amount) };
}

// One entry for each saree. After a new price, every piece in stock needs a new sticker.
export function toSavedSarees(results) {
  const sarees = new Map();
  for (const { saree, qty, is_new: isNew, old_selling_price: oldPrice } of results) {
    const before = sarees.get(saree._id);
    const isRepriced = Boolean(before?.isRepriced || (!isNew && oldPrice && oldPrice !== saree.price));
    const pieces = (before?.pieces ?? 0) + qty;
    sarees.set(saree._id, { status: 'added', number: saree._id, values: { name: saree.name }, saree, pieces, isRepriced,
      stickers: Math.min(isRepriced ? saree.stock ?? pieces : pieces, MAX_LABELS) });
  }
  return [...sarees.values()];
}
