import { formatShortRupees } from '../../utils/numbers.js';
import { BarcodeImage } from '../sarees/BarcodeImage.jsx';

// One sticker of an A4 page: price, barcode and code, with a line to cut along.
export function SheetLabel({ saree, fields }) {
  return (
    <article className="flex h-sheet-label-h w-sheet-label-w shrink-0 flex-col items-center justify-center gap-1 overflow-hidden border border-dashed border-field bg-white px-1 text-center text-label-code text-black">
      {fields.name && <p className="w-full truncate font-semibold">{saree.name}</p>}
      {fields.price && <p className="text-label-title font-bold whitespace-nowrap">{formatShortRupees(saree.price)}</p>}
      <BarcodeImage barcode={saree.barcode} />
      <p className="tracking-wider">{saree.barcode}</p>
      {fields.mrp && saree.mrp && <p className="whitespace-nowrap">MRP {formatShortRupees(saree.mrp)}</p>}
    </article>
  );
}
