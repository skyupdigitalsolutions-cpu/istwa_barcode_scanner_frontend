import { cn } from '../../utils/cn.js';
import { BarcodeImage } from '../sarees/BarcodeImage.jsx';
import { LabelPrices } from './LabelPrices.jsx';
import { LabelRegion } from './LabelRegion.jsx';

const sizes = {
  sm: 'h-label-sm-h w-label-sm-w page-label-sm',
  tall: 'h-label-tall-h w-label-tall-w page-label-tall',
  md: 'h-label-md-h w-label-md-w page-label-md',
  lg: 'h-label-lg-h w-label-lg-w page-label-lg',
};
// 40 mm wide stickers need a narrower barcode.
const NARROW = ['sm', 'tall'];

export function SareeLabel({ saree, size, fields }) {
  return (
    <article className={cn('flex shrink-0 flex-col items-center justify-center gap-px overflow-hidden bg-white px-1.5',
      'text-center text-label text-black', sizes[size])}>
      <LabelRegion saree={saree} fields={fields} />
      {fields.name && <p className="w-full truncate font-semibold">{saree.name}</p>}
      <BarcodeImage barcode={saree.barcode} narrow={NARROW.includes(size)} />
      <p className="tracking-wider">{saree.barcode}</p>
      <LabelPrices saree={saree} size={size} fields={fields} />
      {size === 'lg' && <BarcodeImage barcode={saree.barcode} type="qr" />}
    </article>
  );
}
