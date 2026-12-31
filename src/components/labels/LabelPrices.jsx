import { cn } from '../../utils/cn.js';
import { formatShortRupees } from '../../utils/numbers.js';

// 'one' is the text size for a single price, 'two' for both prices. 'long' is for high prices, so that they fit in one line.
const sizes = {
  sm: { one: 'text-label-price', two: 'text-label-small-prices', long: 'text-label' },
  tall: { one: 'text-label-price', two: 'text-label-small-prices', long: 'text-label' },
  md: { one: 'text-label-price', two: 'text-label-prices', long: 'text-label-prices' },
  lg: { one: 'text-label-title', two: 'text-label-price', long: 'text-label-price' },
  a4: { one: 'text-label-title', two: 'text-sheet-prices', long: 'text-sheet-prices' },
};
// "MRP ₹12,000" and "SP ₹8,640" together have 20 characters.
const LONG = 20;

// Always one line: MRP at the left edge and the selling price at the right edge, in the same size. Only the amounts are bold.
export function LabelPrices({ saree, size, fields }) {
  const mrp = fields.mrp && saree.mrp ? formatShortRupees(saree.mrp) : null;
  const price = fields.price && saree.price ? formatShortRupees(saree.price) : null;
  if (!mrp && !price) return null;
  const both = `MRP ${mrp}SP ${price}`.length > LONG ? 'long' : 'two';
  return (
    <div className={cn('flex w-full items-baseline gap-1 whitespace-nowrap', sizes[size][mrp && price ? both : 'one'])}>
      {mrp && <p>MRP <strong>{mrp}</strong></p>}
      {price && <p className="ml-auto">SP <strong>{price}</strong></p>}
    </div>
  );
}
