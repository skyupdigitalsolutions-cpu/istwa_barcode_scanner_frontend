import { IMPORT_MAX_ROWS } from '#shared';
import { toHundredths } from './numbers.js';

export const toText = (cell) => (cell === null || cell === undefined ? '' : String(cell).trim());
export const toMoney = (cell) => toHundredths(toText(cell).replace(/^(₹|rs\.?)\s*/i, ''));

// Finds the columns by their headings, in any order, and gives the filled rows with their Excel row number.
export function readRows(table, columns, required) {
  const headingAt = table.findIndex((cells) => cells.some((cell) => toText(cell) !== ''));
  if (headingAt === -1) throw 'This file is empty. Download the Excel sheet, fill it, and choose it here.';
  const keys = table[headingAt].map((heading) => columns[toText(heading).toLowerCase().replace(/[^a-z]/g, '')]);
  const missing = Object.keys(required).filter((key) => !keys.includes(key)).map((key) => required[key]);
  if (missing.length > 0) throw `These columns are missing: ${missing.join(', ')}. Use the Excel sheet from this page.`;

  const rows = table.slice(headingAt + 1)
    .map((cells, index) => ({ cells, number: headingAt + index + 2 }))
    .filter(({ cells }) => cells.some((cell) => toText(cell) !== ''));
  if (rows.length === 0) throw 'There are no filled rows in this file yet.';
  if (rows.length > IMPORT_MAX_ROWS) throw `This file has ${rows.length} rows. Import at most ${IMPORT_MAX_ROWS} at once.`;
  return rows.map(({ cells, number }) => ({ number, cells: Object.fromEntries(keys.map((key, index) => [key, cells[index]])) }));
}
