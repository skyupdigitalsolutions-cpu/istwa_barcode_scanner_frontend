import { z } from 'zod';
import { indianToday } from '../utils/indianToday.js';
import { day, optional, recordId } from './common.js';

const followUpFields = {
  date: day.refine((value) => value >= indianToday(), 'Choose today or a later date'),
  note: optional(z.string().trim().max(200, 'Note is too long')),
};

export const followUpSchema = z.strictObject(followUpFields);

// Belongs to a saved customer, or to the customer of a bill. The id makes sure it is saved once.
export const newFollowUpSchema = z.strictObject({
  id: z.uuid('Refresh the page and try again'), customer_id: optional(recordId), invoice_id: optional(recordId), ...followUpFields,
}).refine((f) => Boolean(f.customer_id) !== Boolean(f.invoice_id), 'Choose a customer');

export const followUpDoneSchema = z.strictObject({ done: z.boolean() });
