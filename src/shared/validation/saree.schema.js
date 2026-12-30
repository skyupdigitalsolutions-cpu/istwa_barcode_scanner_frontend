import { z } from 'zod';
import { hsn, optional, paise, text } from './common.js';

export const sareeSchema = z
  .strictObject({
    name: text('Saree name', 100),
    sku: optional(z.string().trim().toUpperCase()
      .regex(/^[A-Z0-9/-]{1,30}$/, 'Use letters, numbers, - and / only')),
    price: paise('Selling price').min(100, 'Price must be at least ₹1')
      .max(100000000, 'Price cannot be above ₹10,00,000'),
    mrp: optional(paise('MRP').min(100, 'MRP must be at least ₹1')),
    hsn,
    gst_bp: z.number('Choose a GST rate').int().min(0).max(10000),
    fabric: optional(z.string().trim().max(50, 'Fabric is too long')),
    colour: optional(z.string().trim().max(50, 'Colour is too long')),
  })
  .refine((s) => s.mrp === undefined || s.price <= s.mrp, {
    path: ['price'], message: 'Selling price cannot be above MRP',
  });

export const sareeActiveSchema = z.strictObject({ active: z.boolean() });

export const IMPORT_BATCH = 50;
export const IMPORT_MAX_ROWS = 1000;

export const importSareesSchema = z.strictObject({
  rows: z.array(sareeSchema).min(1, 'There are no sarees to import').max(IMPORT_BATCH),
});
