import { z } from 'zod';
import { barcode, day as anyDay, optional, recordId } from './common.js';

const page = z.coerce.number().int().min(1).max(100000).default(1);
const limit = z.coerce.number().int().min(1).max(100).default(20);
const search = z.string().trim().max(100, 'Search text is too long').default('');
const day = optional(anyDay);
const inOrder = [(q) => !q.from || !q.to || q.from <= q.to, { path: ['to'], message: 'End date must be after the start date' }];

export const idParamsSchema = z.object({ id: recordId });
export const noteParamsSchema = z.object({ id: recordId, noteId: recordId });
export const barcodeParamsSchema = z.object({ barcode });

export const sareeQuerySchema = z.strictObject({
  search, page, limit,
  status: z.enum(['active', 'hidden', 'all']).default('all'),
  stock: z.enum(['all', 'low']).default('all'),
});

export const purchaseQuerySchema = z.strictObject({ search, page, limit });

export const customerQuerySchema = z.strictObject({ search, page, limit, whatsapp: z.enum(['all', 'stopped']).default('all') });

export const trashQuerySchema = z.strictObject({ search, page, limit });

export const followUpQuerySchema = z.strictObject({
  page, limit,
  show: z.enum(['due', 'open', 'done', 'all']).default('open'),
  customer: optional(recordId),
  invoice: optional(recordId),
});

export const reportQuerySchema = z.strictObject({ from: anyDay, to: anyDay }).refine(...inOrder)
  .refine((q) => Date.parse(q.to) - Date.parse(q.from) <= 366 * 24 * 60 * 60 * 1000, { path: ['to'], message: 'Choose at most one year' });

export const invoiceQuerySchema = z.strictObject({
  search, page, limit,
  from: day,
  to: day,
  status: z.enum(['active', 'pending', 'cancelled', 'all']).default('all'),
}).refine(...inOrder);

export const barcodeQuerySchema = z.strictObject({
  type: z.enum(['code128', 'qr']).default('code128'),
});
