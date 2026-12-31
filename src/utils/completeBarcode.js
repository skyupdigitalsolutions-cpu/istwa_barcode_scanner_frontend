import { BARCODE_PREFIX } from '#shared';

// Typing SIL-1, sil001 or IST/SIL/001 is enough for IST-SIL-001. Anything else stays as it is typed.
export function completeBarcode(typed) {
  const code = typed.trim().toUpperCase().replace(/[\s/]+/g, '-');
  const [, fabric, number] = code.match(new RegExp(`^(?:${BARCODE_PREFIX}-?)?([A-Z]{3})-?(\\d{1,6})$`)) ?? [];
  return fabric && fabric !== BARCODE_PREFIX ? `${BARCODE_PREFIX}-${fabric}-${number.padStart(3, '0')}` : typed.trim();
}
