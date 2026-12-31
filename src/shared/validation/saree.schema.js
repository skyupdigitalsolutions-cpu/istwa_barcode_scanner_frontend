import { z } from 'zod';
import { fabricCode } from '../constants/barcodes.js';
import { hsn, optional, paise, text } from './common.js';

const MAX_STOCK = 100000;
const stock = z.number('Enter the stock as a whole number').int('Enter the stock as a whole number')
  .min(0, 'Stock cannot be negative').max(MAX_STOCK, 'Stock is too high');

export const purchaseCost = z.number('Enter the purchase price').int('Purchase price can have only 2 decimals').min(100, 'Purchase price must be at least ₹1')
  .max(100000000, 'Purchase price cannot be above ₹10,00,000');

const createSchema = (extra) => z
  .strictObject({
    name: text('Saree name', 100),
    sku: optional(z.string().trim().toUpperCase()
      .regex(/^[A-Z0-9/-]{1,30}$/, 'Use letters, numbers, - and / only')),
    mrp: optional(paise('MRP').min(100, 'MRP must be at least ₹1')),
    hsn: optional(hsn),
    fabric: text('Fabric', 50).refine(fabricCode, 'Fabric needs at least 3 English letters, for the barcode'),
    region: optional(z.string().trim().max(50, 'Region is too long')),
    colour: optional(z.string().trim().max(50, 'Colour is too long')),
    ...extra,
  });

// The GST rate is not part of a saree: a bill takes it from Settings.
// The selling price is never sent: the server works it out from the purchase price and the margin in Settings.
// Stock is entered with a new saree. Later it changes only by sales and by adding or correcting pieces.
export const newSareeSchema = createSchema({ purchase_price: purchaseCost, stock });
export const sareeSchema = createSchema({ purchase_price: optional(purchaseCost) });

export const stockChangeSchema = z.strictObject({
  change: z.number('Enter a whole number').int('Enter a whole number').min(-MAX_STOCK, 'This number is too high').max(MAX_STOCK, 'This number is too high'),
});

export const sareeActiveSchema = z.strictObject({ active: z.boolean() });

export const IMPORT_BATCH = 50;
export const IMPORT_MAX_ROWS = 1000;

export const importSareesSchema = z.strictObject({
  rows: z.array(newSareeSchema).min(1, 'There are no sarees to import').max(IMPORT_BATCH),
});
