export const PERCENT = 'percent';
export const AMOUNT = 'amount';

// "Up to ₹1,000" includes ₹1,000.50, so paise never fall between two ranges.
export const findMargin = (cost, rules = []) => rules
  .filter((rule) => cost >= rule.from && cost < (rule.to ?? Infinity) + 100)
  .sort((a, b) => b.from - a.from)[0];

// Purchase price plus the margin of its price range, rounded up to a whole rupee. Gives null without a matching range.
export function sellingPriceFor(cost, rules) {
  const rule = Number.isInteger(cost) ? findMargin(cost, rules) : undefined;
  if (!rule) return null;
  const margin = rule.type === PERCENT ? (cost * rule.value) / 10000 : rule.value;
  return Math.ceil((cost + margin) / 100) * 100;
}
