import { z } from 'zod';
import { phone } from './common.js';

export const sendInvoiceSchema = z.strictObject({ phone: z.preprocess((value) => value ?? '', phone) });
