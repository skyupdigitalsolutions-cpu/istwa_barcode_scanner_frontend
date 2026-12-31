import { z } from 'zod';
import { fabricCode } from '../constants/barcodes.js';
import { hsn, optional, pastDay, recordId, text } from './common.js';
import { purchaseCost } from './saree.schema.js';

export const RECEIPT_MAX_ROWS = 100;

// A row with saree_id adds pieces to that saree. Any other row creates a new saree.
const rowSchema = z.strictObject({
  saree_id: optional(recordId),
  name: text('Saree name', 100),
  region: optional(z.string().trim().max(50, 'Region is too long')),
  fabric: optional(z.string().trim().max(50, 'Fabric is too long')),
  hsn: optional(hsn),
  qty: z.number('Enter the number of pieces').int('Pieces must be a whole number')
    .min(1, 'Pieces must be at least 1').max(100000, 'Pieces are too many'),
  price: purchaseCost,
}).refine((row) => row.saree_id || fabricCode(row.fabric), { path: ['fabric'], message: 'Enter the fabric, for the barcode' });

export const receiveSchema = z.strictObject({
  // Makes sure that one receipt is saved once, even when the button is clicked again.
  id: z.uuid('Refresh the page and try again'),
  date: pastDay,
  supplier: optional(z.string().trim().max(100, 'Supplier is too long')),
  invoice_no: optional(z.string().trim().max(50, 'Purchase invoice number is too long')),
  rows: z.array(rowSchema).min(1, 'Add at least one saree').max(RECEIPT_MAX_ROWS, 'A receipt can have 100 rows at most'),
});
