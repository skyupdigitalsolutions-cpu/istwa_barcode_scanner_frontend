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

// Always one line: MRP on the left and the selling price on the right, in the same size.
export function LabelPrices({ saree, size, fields }) {
  const prices = [['MRP', fields.mrp && saree.mrp], ['SP', fields.price && saree.price]]
    .filter(([, price]) => price).map(([name, price]) => `${name} ${formatShortRupees(price)}`);
  if (prices.length === 0) return null;
  const both = prices.join('').length > LONG ? 'long' : 'two';
  return (
    <div className={cn('flex items-baseline justify-center gap-2 font-bold whitespace-nowrap', sizes[size][prices.length === 2 ? both : 'one'])}>
      {prices.map((price) => <p key={price}>{price}</p>)}
    </div>
  );
}
