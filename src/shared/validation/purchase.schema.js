import { z } from 'zod';
import { optional, paise, pastDay, text } from './common.js';
import { IMPORT_BATCH } from './saree.schema.js';

export const purchaseSchema = z.strictObject({
  date: pastDay,
  code: text('Saree code', 40).toUpperCase(),
  qty: z.number('Enter the number of pieces').int('Pieces must be a whole number')
    .min(1, 'Pieces must be at least 1').max(100000, 'Pieces are too many'),
  price: optional(paise('Purchase price').min(0, 'Purchase price cannot be negative').max(100000000, 'Purchase price cannot be above ₹10,00,000')),
  supplier: optional(z.string().trim().max(100, 'Supplier is too long')),
  invoice_no: optional(z.string().trim().max(50, 'Purchase invoice number is too long')),
  note: optional(z.string().trim().max(200, 'Note is too long')),
});

export const importPurchasesSchema = z.strictObject({
  rows: z.array(purchaseSchema).min(1, 'There are no purchases to import').max(IMPORT_BATCH),
});
