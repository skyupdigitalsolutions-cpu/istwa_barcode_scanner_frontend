import { expect, test } from 'vitest';
import { createKeyBuffer } from '../utils/readerKeys.js';

function type(text, gap, ended = true) {
  const buffer = createKeyBuffer();
  [...text].forEach((key, index) => buffer.add(key, 1000 + index * gap));
  return buffer.read(ended);
}

test('a barcode reader is told apart from typing', () => {
  expect(type('IST-SIL-001', 5)).toEqual({ code: 'IST-SIL-001' });
  expect(type('ist/sil/001', 5)).toEqual({ code: 'IST-SIL-001' });
  // With an extra sign before the code, without Enter, and over slow Bluetooth.
  expect(type(']C1IST-COT-1000', 5, false)).toEqual({ code: 'IST-COT-1000' });
  expect(type('IST-SIL-001', 120)).toEqual({ code: 'IST-SIL-001' });
  expect(type('IST-SIL-001', 120, false)).toBeNull();
  expect(type('1000000001', 10)).toEqual({ code: '1000000001' });
  expect(type('9876543210', 90)).toBeNull();
  expect(type('8901234567890', 10)).toEqual({ other: '8901234567890' });
  expect(type('Asha', 10)).toBeNull();
});

test('the text from before the scan is known, even without a pause', () => {
  const buffer = createKeyBuffer();
  [...'AshaIST-SIL-001'].forEach((key, index) => buffer.add(key, index < 4 ? index * 120 : 480 + index * 5, index));
  expect(buffer.read(false)).toEqual({ code: 'IST-SIL-001', field: 4 });
});

test('a pause starts a new code', () => {
  const buffer = createKeyBuffer();
  [...'IST-SI'].forEach((key, index) => buffer.add(key, index * 5));
  [...'L-001'].forEach((key, index) => buffer.add(key, 900 + index * 5));
  expect(buffer.read(true)).toBeNull();
});
