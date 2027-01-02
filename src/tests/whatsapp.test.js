import { expect, test } from 'vitest';
import { createDraft, PENDING } from '../hooks/invoiceDraft.js';
import { willSend } from '../utils/invoiceDraftRules.js';

const settings = { whatsapp_ready: true, whatsapp_auto: true };
const draft = (extra = {}, phone = '9876543210') => ({ ...createDraft(), customer: { phone }, ...extra });

test('paid bills are sent automatically, unless someone unticks it', () => {
  expect(willSend(draft(), settings)).toBe(true);
  expect(willSend(draft({ send_whatsapp: false }), settings)).toBe(false);
  expect(willSend(draft(), { ...settings, whatsapp_auto: false })).toBe(false);
  expect(willSend(draft({ send_whatsapp: true }), { ...settings, whatsapp_auto: false })).toBe(true);
  expect(willSend(draft(), { ...settings, whatsapp_ready: false })).toBe(false);
  expect(willSend(draft({ payment: { status: PENDING, rows: [] } }), settings)).toBe(false);
});
