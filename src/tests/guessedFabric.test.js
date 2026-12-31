import { expect, test } from 'vitest';
import { guessText, mustCheckFabric } from '../utils/receiptForm.js';

test('a guessed fabric is marked until the person changes it', () => {
  const row = { saree: null, fabric: 'Polyester', fabric_guess: { fabric: 'Polyester', from: 'hsn' } };
  expect(guessText(row)).toMatch(/HSN/);
  expect(mustCheckFabric(row)).toBe(true);
  expect(guessText({ ...row, fabric: 'Silk' })).toBeUndefined();
  expect(mustCheckFabric({ ...row, fabric: 'Silk' })).toBe(false);
  expect(mustCheckFabric({ ...row, fabric: '' })).toBe(true);
  expect(mustCheckFabric({ ...row, fabric_guess: { fabric: 'Polyester', from: 'name' } })).toBe(false);
});
