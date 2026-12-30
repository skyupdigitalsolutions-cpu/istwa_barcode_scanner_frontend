import { withDashes } from '#shared';

export const photoUrl = (key) => `/api/photos/${encodeURIComponent(key)}`;
export const barcodeUrl = (barcode, type) => `/api/barcodes/${withDashes(barcode)}?type=${type}`;
