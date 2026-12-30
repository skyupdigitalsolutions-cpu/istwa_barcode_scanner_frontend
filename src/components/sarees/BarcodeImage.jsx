import { isOldBarcode } from '#shared';
import { barcodeUrl } from '../../utils/photoUrl.js';

// The width follows the number of bars, so every bar is wide enough for the printer and the scanner.
function sizeOf(barcode, type, narrow) {
  if (type === 'qr') return 'size-qr';
  if (isOldBarcode(barcode)) return 'h-code128-h w-code128-old-w';
  return narrow ? 'h-code128-h w-code128-narrow-w' : 'h-code128-h w-code128-w';
}

export function BarcodeImage({ barcode, type = 'code128', narrow = false }) {
  return <img src={barcodeUrl(barcode, type)} alt={`Barcode ${barcode}`}
    className={`max-w-none shrink-0 ${sizeOf(barcode, type, narrow)}`} />;
}
