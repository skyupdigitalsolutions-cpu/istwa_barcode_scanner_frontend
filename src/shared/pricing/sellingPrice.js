export const PERCENT = 'percent';
export const AMOUNT = 'amount';

// "Up to ₹1,000" includes ₹1,000.50, so paise never fall between two ranges.
export const findMargin = (cost, rules = []) => rules
  .filter((rule) => cost >= rule.from && cost < (rule.to ?? Infinity) + 100)
  .sort((a, b) => b.from - a.from)[0];

// A percentage or an amount on top, rounded up to a whole rupee.
const addMargin = (amount, type, value) => Math.ceil((amount + (type === PERCENT ? (amount * value) / 10000 : value)) / 100) * 100;

// Purchase price plus the margin of its price range. Gives null without a matching range.
export function sellingPriceFor(cost, rules) {
  const rule = Number.isInteger(cost) ? findMargin(cost, rules) : undefined;
  return rule ? addMargin(cost, rule.type, rule.value) : null;
}

// Selling price plus the MRP margin of the same range, so the MRP is never below the selling price. Gives null without one.
export function mrpFor(cost, price, rules) {
  const rule = Number.isInteger(cost) && Number.isInteger(price) ? findMargin(cost, rules) : undefined;
  return Number.isInteger(rule?.mrp_value) ? addMargin(price, rule.mrp_type, rule.mrp_value) : null;
}
