import { z } from 'zod';
import { phone } from './common.js';

export const sendInvoiceSchema = z.strictObject({ phone: z.preprocess((value) => value ?? '', phone) });

// stopped: this customer wants no WhatsApp messages.
export const whatsappChoiceSchema = z.strictObject({ stopped: z.boolean() });
