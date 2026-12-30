import { barcodeUrl } from '../../utils/photoUrl.js';

const sizes = { code128: 'h-code128-h w-code128-w', qr: 'size-qr' };

export function BarcodeImage({ barcode, type = 'code128' }) {
  return <img src={barcodeUrl(barcode, type)} alt={`Barcode ${barcode}`} className={`max-w-none shrink-0 ${sizes[type]}`} />;
}
