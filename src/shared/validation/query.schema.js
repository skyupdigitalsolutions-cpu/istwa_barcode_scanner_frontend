import { z } from 'zod';
import { barcode, optional, recordId } from './common.js';

const page = z.coerce.number().int().min(1).max(100000).default(1);
const limit = z.coerce.number().int().min(1).max(100).default(20);
const search = z.string().trim().max(100, 'Search text is too long').default('');
const day = optional(z.iso.date('Choose a valid date'));

export const idParamsSchema = z.object({ id: recordId });
export const barcodeParamsSchema = z.object({ barcode });

export const sareeQuerySchema = z.strictObject({
  search, page, limit,
  status: z.enum(['active', 'hidden', 'all']).default('all'),
});

export const invoiceQuerySchema = z.strictObject({
  search, page, limit,
  from: day,
  to: day,
  status: z.enum(['active', 'cancelled', 'all']).default('all'),
}).refine((q) => !q.from || !q.to || q.from <= q.to, {
  path: ['to'], message: 'End date must be after the start date',
});

export const barcodeQuerySchema = z.strictObject({
  type: z.enum(['code128', 'qr']).default('code128'),
});
