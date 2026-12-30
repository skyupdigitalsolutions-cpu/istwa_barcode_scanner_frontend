import { cn } from '../../utils/cn.js';
import { formatShortRupees } from '../../utils/numbers.js';
import { BarcodeImage } from '../sarees/BarcodeImage.jsx';

const sizes = {
  sm: 'h-label-sm-h w-label-sm-w page-label-sm',
  md: 'h-label-md-h w-label-md-w page-label-md',
  lg: 'h-label-lg-h w-label-lg-w page-label-lg',
};

export function SareeLabel({ saree, size, fields }) {
  const details = [saree.fabric, saree.colour].filter(Boolean).join(' · ');
  const showDetails = fields.details && details && size !== 'sm';
  const showMrp = fields.mrp && saree.mrp;
  return (
    <article className={cn('flex shrink-0 flex-col items-center justify-center gap-px overflow-hidden bg-white px-1',
      'text-center text-label text-black', sizes[size])}>
      <p className="w-full truncate font-semibold">{saree.name}</p>
      {showDetails && <p className="w-full truncate">{details}</p>}
      <BarcodeImage barcode={saree.barcode} />
      <p className="tracking-widest">{saree.barcode}</p>
      <div className="flex items-center justify-center gap-3">
        {size === 'lg' && <BarcodeImage barcode={saree.barcode} type="qr" />}
        <div className={cn(size !== 'lg' && 'flex items-baseline gap-2')}>
          {showMrp && <p className="whitespace-nowrap">MRP {formatShortRupees(saree.mrp)}</p>}
          {fields.price && <p className="text-label-price font-bold whitespace-nowrap">{formatShortRupees(saree.price)}</p>}
        </div>
      </div>
    </article>
  );
}
