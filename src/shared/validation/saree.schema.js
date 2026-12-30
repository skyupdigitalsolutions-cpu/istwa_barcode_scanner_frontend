import { z } from 'zod';
import { fabricCode } from '../constants/barcodes.js';
import { hsn, optional, paise, text } from './common.js';

const MAX_STOCK = 100000;
const stock = z.number('Enter the stock as a whole number').int('Enter the stock as a whole number')
  .min(0, 'Stock cannot be negative').max(MAX_STOCK, 'Stock is too high');

const createSchema = (extra) => z
  .strictObject({
    name: text('Saree name', 100),
    sku: optional(z.string().trim().toUpperCase()
      .regex(/^[A-Z0-9/-]{1,30}$/, 'Use letters, numbers, - and / only')),
    price: paise('Selling price').min(100, 'Price must be at least ₹1')
      .max(100000000, 'Price cannot be above ₹10,00,000'),
    purchase_price: optional(paise('Purchase price').min(0, 'Purchase price cannot be negative')
      .max(100000000, 'Purchase price cannot be above ₹10,00,000')),
    mrp: optional(paise('MRP').min(100, 'MRP must be at least ₹1')),
    hsn,
    gst_bp: z.number('Choose a GST rate').int().min(0).max(10000),
    fabric: text('Fabric', 50).refine(fabricCode, 'Fabric needs at least 3 English letters, for the barcode'),
    colour: optional(z.string().trim().max(50, 'Colour is too long')),
    ...extra,
  })
  .refine((s) => s.mrp === undefined || s.price <= s.mrp, {
    path: ['price'], message: 'Selling price cannot be above MRP',
  });

// Stock is entered with a new saree. Later it changes only by sales and by adding or correcting pieces.
export const newSareeSchema = createSchema({ stock });
export const sareeSchema = createSchema({});

export const stockChangeSchema = z.strictObject({
  change: z.number('Enter a whole number').int('Enter a whole number').min(-MAX_STOCK, 'This number is too high').max(MAX_STOCK, 'This number is too high'),
});

export const sareeActiveSchema = z.strictObject({ active: z.boolean() });

export const IMPORT_BATCH = 50;
export const IMPORT_MAX_ROWS = 1000;

export const importSareesSchema = z.strictObject({
  rows: z.array(newSareeSchema).min(1, 'There are no sarees to import').max(IMPORT_BATCH),
});
