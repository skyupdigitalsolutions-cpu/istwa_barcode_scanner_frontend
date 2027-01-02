import { z } from 'zod';
import { BARCODE_PATTERN, withDashes } from '../constants/barcodes.js';
import { isStateCode } from '../constants/states.js';
import { indianToday } from '../utils/indianToday.js';

// Used only when a rule has no message of its own.
z.config({ customError: () => 'This value is not valid' });

export const text = (label, max) =>
  z.string(`${label} is required`).trim().min(1, { error: `${label} is required`, abort: true }).max(max, `${label} is too long`);

export const optional = (schema) =>
  z.preprocess((v) => (typeof v === 'string' && v.trim() === '' ? undefined : v), schema.optional());

export const paise = (label) =>
  z.number(`${label} must be a number`).int(`${label} can have only 2 decimals`);

export const barcode = z.string('Scan or enter a barcode').trim().toUpperCase().overwrite(withDashes)
  .regex(BARCODE_PATTERN, 'This is not a saree barcode. It looks like IST-SIL-001');
export const day = z.iso.date({ error: 'Choose a valid date', abort: true });
export const pastDay = day.refine((value) => value <= indianToday(), 'The date cannot be in the future');
export const phone = z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit mobile number');
export const region = text('Region', 50);
export const hsn = z.string('HSN must be 4, 6 or 8 digits').trim().regex(/^(\d{4}|\d{6}|\d{8})$/, 'HSN must be 4, 6 or 8 digits');

const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function isValidGstin(value) {
  if (!GSTIN.test(value)) return false;
  const sum = [...value.slice(0, 14)].reduce((total, char, i) => {
    const product = CHARS.indexOf(char) * (i % 2 === 0 ? 1 : 2);
    return total + Math.floor(product / 36) + (product % 36);
  }, 0);
  return CHARS[(36 - (sum % 36)) % 36] === value[14];
}

export const gstin = z.string().trim().toUpperCase().refine(isValidGstin, 'GSTIN is not valid');

export const stateCode = z.string('Choose a state').refine(isStateCode, 'Choose a state');
export const recordId = z.string().regex(/^[0-9a-f]{24}$/, 'This record was not found');
