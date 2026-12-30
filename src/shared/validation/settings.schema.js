import { z } from 'zod';
import { INVOICE_PAPERS, LABEL_SIZES } from '../constants/labels.js';
import { gstin, optional, phone, stateCode, text } from './common.js';

const gstRate = z.number('Enter a GST rate').int().min(0, 'GST rate cannot be negative')
  .max(10000, 'GST rate cannot be above 100%');

export const settingsSchema = z
  .strictObject({
    name: text('Shop name', 100),
    address: text('Address', 250),
    phone: optional(phone),
    gstin,
    state_code: stateCode,
    invoice_prefix: z.string().trim().toUpperCase()
      .regex(/^[A-Z0-9]{2,4}$/, 'Use 2 to 4 letters or numbers'),
    gst_rates: z.array(gstRate).min(1, 'Add at least one GST rate').max(10, 'Too many GST rates')
      .transform((rates) => [...new Set(rates)].sort((a, b) => a - b)),
    max_discount_bp: z.number('Enter 0 to 100').int().min(0, 'Enter 0 to 100')
      .max(10000, 'Enter 0 to 100'),
    label_size: z.enum(LABEL_SIZES, 'Choose a label size'),
    invoice_paper: z.enum(INVOICE_PAPERS, 'Choose a paper size'),
  })
  .refine((s) => s.gstin.startsWith(s.state_code), {
    path: ['state_code'], message: 'State does not match the GSTIN',
  });

export const DEFAULT_SETTINGS = {
  name: '', address: '', phone: '', gstin: '', state_code: '',
  invoice_prefix: 'IST', gst_rates: [500, 1800], max_discount_bp: 1000,
  label_size: 'md', invoice_paper: 'a4', logo_key: null,
};
