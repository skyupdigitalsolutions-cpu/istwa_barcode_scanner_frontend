import { z } from 'zod';
import { phone, text } from './common.js';
import { customerSchema } from './invoice.schema.js';

// A saved customer is recognised by the mobile number.
export const savedCustomerSchema = customerSchema.extend({
  name: text('Name', 100),
  phone: z.preprocess((value) => value ?? '', phone),
}).refine((c) => !c.gstin || !c.state_code || c.gstin.startsWith(c.state_code), { path: ['state_code'], message: 'State does not match the GSTIN' });
