import { z } from 'zod';
import { INVOICE_PAPERS, LABEL_SIZES } from '../constants/labels.js';
import { AMOUNT, PERCENT } from '../pricing/sellingPrice.js';
import { gstin, optional, paise, phone, stateCode, text } from './common.js';

const gstRate = z.number('Enter a GST rate').int().min(0, 'GST rate cannot be negative')
  .max(10000, 'GST rate cannot be above 100%');

const margin = z.number('Enter the margin').int('Margin can have only 2 decimals').min(0, 'Margin cannot be negative').max(100000000, 'Margin is too high');

const marginRule = z.strictObject({
  from: paise('From').min(0, 'Enter 0 or more'),
  to: optional(paise('Up to').min(0, 'Enter 0 or more')),
  type: z.enum([PERCENT, AMOUNT]),
  value: margin,
  // On top of the selling price. Empty means no MRP.
  mrp_type: z.enum([PERCENT, AMOUNT]).default(PERCENT),
  mrp_value: optional(margin),
}).refine((rule) => rule.to === undefined || rule.to >= rule.from, { path: ['to'], message: 'Must be above "From"' });

// Every purchase price may match one range only.
const marginRules = z.array(marginRule).max(20, 'Too many price ranges').superRefine((rules, ctx) => {
  const sorted = rules.map((rule, index) => ({ ...rule, index })).sort((a, b) => a.from - b.from);
  sorted.slice(1).forEach((rule, i) => {
    if (rule.from <= (sorted[i].to ?? Infinity)) {
      ctx.addIssue({ code: 'custom', path: [rule.index, 'from'], message: 'This range overlaps another one' });
    }
  });
});

export const settingsSchema = z
  .strictObject({
    name: text('Shop name', 100),
    address: text('Address', 250),
    phone: optional(phone),
    website: optional(z.string().trim().max(100, 'Website is too long').regex(/^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/, 'Enter a website like www.istwa.in')),
    email: optional(z.email('Enter a valid email').max(100, 'Email is too long')),
    gstin,
    state_code: stateCode,
    invoice_prefix: z.string().trim().toUpperCase()
      .regex(/^[A-Z0-9]{2,4}$/, 'Use 2 to 4 letters or numbers'),
    gst_rates: z.array(gstRate).min(1, 'Add at least one GST rate').max(10, 'Too many GST rates')
      .transform((rates) => [...new Set(rates)].sort((a, b) => a - b)),
    default_gst_bp: optional(gstRate),
    max_discount_bp: z.number('Enter 0 to 100').int().min(0, 'Enter 0 to 100')
      .max(10000, 'Enter 0 to 100'),
    // GST on top of the price, or already inside it.
    gst_added: z.boolean().default(true),
    round_off: z.boolean().default(true),
    // Paid invoices go to the customer's WhatsApp without asking.
    whatsapp_auto: z.boolean().default(true),
    low_stock_limit: optional(z.number('Enter a whole number').int('Enter a whole number').min(0, 'Enter 0 or more').max(1000, 'Enter 1000 or less')),
    margin_rules: marginRules.default([]),
    label_size: z.enum(LABEL_SIZES, 'Choose a label size'),
    invoice_paper: z.enum(INVOICE_PAPERS, 'Choose a paper size'),
  })
  .refine((s) => s.gstin.startsWith(s.state_code), {
    path: ['state_code'], message: 'State does not match the GSTIN',
  })
  .refine((s) => s.default_gst_bp === undefined || s.gst_rates.includes(s.default_gst_bp), {
    path: ['default_gst_bp'], message: 'Choose one of your GST rates',
  });

export const DEFAULT_SETTINGS = {
  name: '', address: '', phone: '', website: 'www.istwa.in', email: 'Contact@istwa.in', gstin: '', state_code: '',
  invoice_prefix: 'IST', gst_rates: [500, 1800], default_gst_bp: 500, max_discount_bp: 1000,
  gst_added: true, round_off: true, whatsapp_auto: true, low_stock_limit: 2, margin_rules: [],
  label_size: 'md', invoice_paper: 'a4', logo_key: null, signature_key: null,
};
