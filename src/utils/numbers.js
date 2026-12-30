// "2500.50" -> 250050. More than two decimals gives a fraction, which validation then rejects.
export function toHundredths(value) {
  const clean = String(value).replaceAll(',', '').trim();
  if (clean === '') return undefined;
  return Number((Number(clean) * 100).toFixed(4));
}

export const fromHundredths = (value) =>
  (Number.isFinite(value) ? String(value / 100) : '');

export const formatPercent = (basisPoints) => `${basisPoints / 100}%`;

// Labels have little space, so whole amounts are shown without ".00".
const short = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', trailingZeroDisplay: 'stripIfInteger' });
export const formatShortRupees = (paise) => short.format(paise / 100);
