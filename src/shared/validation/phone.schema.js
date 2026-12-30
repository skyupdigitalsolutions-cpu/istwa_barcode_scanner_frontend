import { z } from 'zod';
import { barcode } from './common.js';

export const pairPhoneSchema = z.strictObject({ address: z.url('The address is not valid').max(200) });

export const joinPhoneSchema = z.strictObject({
  code: z.string('Enter the 6-digit code').transform((value) => value.replace(/\s/g, ''))
    .pipe(z.string().regex(/^\d{6}$/, 'Enter the 6-digit code')),
});

export const phoneScanSchema = z.strictObject({ barcode, scan_id: z.uuid() });

export const pairParamsSchema = z.object({ id: z.uuid() });
