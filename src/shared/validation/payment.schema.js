import { z } from 'zod';
import { PAYMENT_METHODS } from '../constants/payments.js';
import { optional, paise, pastDay } from './common.js';

const fields = {
  method: z.enum(PAYMENT_METHODS.map(({ value }) => value), 'Choose a payment method'),
  amount: paise('Amount').min(1, 'Enter the amount'),
  date: optional(pastDay),
  received_by: optional(z.string().trim().max(60, 'Name is too long')),
};
const createSchema = (extra) => z.strictObject({ ...fields, ...extra })
  .refine((payment) => !payment.received_by || payment.method === 'cash',
    { path: ['received_by'], message: 'Received by is only for cash' });

export const paymentSchema = createSchema({});
// The id makes sure that one payment is saved once, even when the button is clicked again.
export const addPaymentSchema = createSchema({ id: z.uuid('Refresh the page and try again') });
