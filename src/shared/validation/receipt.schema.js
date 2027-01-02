import { z } from 'zod';
import { fabricCode } from '../constants/barcodes.js';
import { hsn, optional, pastDay, recordId, region, text } from './common.js';
import { purchaseCost } from './saree.schema.js';

export const RECEIPT_MAX_ROWS = 100;

// A row with saree_id adds pieces to that saree. Any other row creates a new saree.
const rowSchema = z.strictObject({
  saree_id: optional(recordId),
  name: text('Saree name', 100),
  region: optional(region),
  fabric: optional(z.string().trim().max(50, 'Fabric is too long')),
  hsn: optional(hsn),
  qty: z.number('Enter the number of pieces').int('Pieces must be a whole number')
    .min(1, 'Pieces must be at least 1').max(100000, 'Pieces are too many'),
  price: purchaseCost,
}).refine((row) => row.saree_id || fabricCode(row.fabric), { path: ['fabric'], message: 'Enter the fabric, for the barcode' })
  .refine((row) => row.saree_id || row.region, { path: ['region'], message: 'Region is required' });

export const receiveSchema = z.strictObject({
  // Makes sure that one receipt is saved once, even when the button is clicked again.
  id: z.uuid('Refresh the page and try again'),
  date: pastDay,
  supplier: optional(z.string().trim().max(100, 'Supplier is too long')),
  invoice_no: optional(z.string().trim().max(50, 'Purchase invoice number is too long')),
  // The GST on the receipt. The prices of the rows are before GST. With add_gst, the GST is also part of what a saree costs the shop.
  gst_bp: optional(z.number('GST must be a number').int('GST can have only 2 decimals').min(0, 'GST cannot be negative').max(4000, 'GST cannot be above 40%')),
  add_gst: z.boolean().default(false),
  rows: z.array(rowSchema).min(1, 'Add at least one saree').max(RECEIPT_MAX_ROWS, 'A receipt can have 100 rows at most'),
});
