// A barcode looks like IST/SIL/001: the shop, the fabric and a number that counts separately for each fabric.
export const BARCODE_PREFIX = 'IST';
export const BARCODE_PATTERN = /^(IST\/[A-Z]{3}\/\d{3,6}|\d{10})$/;
// Some stickers were printed with dashes. Web addresses use dashes too, because / separates their parts.
export const withSlashes = (barcode) => barcode.replaceAll('-', '/');
export const withDashes = (barcode) => barcode.replaceAll('/', '-');
// Sarees added before this format have a 10-digit number.
export const isOldBarcode = (barcode) => /^\d{10}$/.test(barcode);

// "Pure silk" and "Soft Silk" are both SIL. Any other fabric uses its first three letters.
const KNOWN_FABRICS = ['silk', 'cotton', 'linen', 'georgette', 'chiffon', 'crepe', 'organza', 'tissue'];

export function fabricCode(fabric) {
  const name = String(fabric ?? '').toLowerCase();
  const known = KNOWN_FABRICS.find((word) => name.includes(word)) ?? name;
  const letters = known.replace(/[^a-z]/g, '');
  return letters.length >= 3 ? letters.slice(0, 3).toUpperCase() : null;
}
