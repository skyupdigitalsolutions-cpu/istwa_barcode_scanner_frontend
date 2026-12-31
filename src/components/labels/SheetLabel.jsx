import { BarcodeImage } from '../sarees/BarcodeImage.jsx';
import { LabelPrices } from './LabelPrices.jsx';
import { LabelRegion } from './LabelRegion.jsx';

// One sticker of an A4 page: prices, barcode and code, with a line to cut along.
export function SheetLabel({ saree, fields }) {
  return (
    <article className="flex h-sheet-label-h w-sheet-label-w shrink-0 flex-col items-center justify-center gap-1 overflow-hidden border border-dashed border-field bg-white px-1.5 text-center text-label-code text-black">
      <LabelRegion saree={saree} fields={fields} />
      {fields.name && <p className="w-full truncate font-semibold">{saree.name}</p>}
      <LabelPrices saree={saree} size="a4" fields={fields} />
      <BarcodeImage barcode={saree.barcode} />
      <p className="tracking-wider">{saree.barcode}</p>
    </article>
  );
}
