import { z } from 'zod';
import { sumPayments } from '../constants/payments.js';
import { barcode, gstin, hsn, optional, paise, phone, recordId, stateCode, text } from './common.js';
import { followUpSchema } from './followUp.schema.js';
import { paymentSchema } from './payment.schema.js';

// CGST Rule 46: from ₹50,000 the customer's name, address and state are needed.
export const LARGE_INVOICE = 5000000;

export const customerSchema = z.strictObject({
  name: optional(z.string().trim().max(100, 'Name is too long')),
  phone: optional(phone),
  gstin: optional(gstin),
  address: optional(z.string().trim().max(250, 'Address is too long')),
  state_code: optional(stateCode),
});

function checkCustomer(ctx, customer, isNeeded, path = []) {
  const report = (field, message) => ctx.addIssue({ code: 'custom', path: [...path, field], message });
  if (isNeeded || customer.gstin) {
    if (!customer.name) report('name', 'Name is required for this invoice');
    if (!customer.address) report('address', 'Address is required for this invoice');
    if (!customer.state_code) report('state_code', 'State is required for this invoice');
  }
  if (customer.gstin && customer.state_code && !customer.gstin.startsWith(customer.state_code)) {
    report('state_code', 'State does not match the GSTIN');
  }
}

// For changing the customer of an invoice that already exists.
export const customerSchemaFor = (isNeeded) =>
  customerSchema.superRefine((customer, ctx) => checkCustomer(ctx, customer, isNeeded));

const quantity = z.number('Enter the number of pieces').int('Quantity must be a whole number')
  .min(1, 'Quantity must be at least 1').max(999, 'Quantity cannot be above 999');

// An item typed on the bill, without a barcode. Its price is typed too, and no stock is counted.
const manualFields = {
  name: text('Item name', 100),
  hsn: optional(hsn),
  price: paise('Price').min(100, 'Price must be at least ₹1').max(100000000, 'Price cannot be above ₹10,00,000'),
  is_saree: z.boolean().default(true),
};
export const manualItemSchema = z.strictObject({ ...manualFields, qty: quantity });

export const invoiceSchema = z
  .strictObject({
    request_id: z.uuid('Refresh the page and try again'),
    replaces: optional(recordId),
    customer: customerSchema,
    delivery_state_code: optional(stateCode),
    items: z.array(z.strictObject({
      barcode: barcode.optional(),
      manual: z.strictObject(manualFields).optional(),
      qty: quantity,
      discount: paise('Discount').min(0, 'Discount cannot be negative'),
      gst_bp: z.number().int().min(0).max(10000).optional(),
    }).refine((item) => Boolean(item.barcode) !== Boolean(item.manual), { path: ['barcode'], message: 'Scan or enter a barcode' })).min(1, 'Add at least one saree').max(100, 'An invoice can have 100 items at most'),
    // Every bill has GST. Pages that were opened before this rule still send "true".
    with_gst: z.literal(true, 'Bills without GST are no longer possible. Refresh the page.').optional(),
    round_off: z.boolean().default(true),
    // Empty or less than the total: the sale is saved with its payment pending.
    payments: z.array(paymentSchema).max(10, 'A bill can have 10 payments at most').default([]),
    expected_total: paise('Total').min(0),
    follow_up: followUpSchema.optional(),
  })
  .superRefine((invoice, ctx) => {
    const { customer, items } = invoice;
    const isNeeded = invoice.expected_total >= LARGE_INVOICE || Boolean(invoice.delivery_state_code);
    checkCustomer(ctx, customer, isNeeded, ['customer']);
    if (invoice.follow_up && !customer.phone) {
      ctx.addIssue({ code: 'custom', path: ['customer', 'phone'], message: 'A follow-up needs the mobile number' });
    }
    if (sumPayments(invoice.payments) > invoice.expected_total) {
      ctx.addIssue({ code: 'custom', path: ['payments'], message: 'The payments are more than the total' });
    }
    const barcodes = items.flatMap((item) => item.barcode ?? []);
    if (new Set(barcodes).size !== barcodes.length) {
      ctx.addIssue({ code: 'custom', path: ['items'], message: 'The same saree is listed twice' });
    }
  });

export const cancelInvoiceSchema = z.strictObject({
  reason: z.string('Enter a reason for cancelling').trim()
    .min(5, 'Enter a reason for cancelling (at least 5 characters)')
    .max(200, 'Reason is too long'),
});
