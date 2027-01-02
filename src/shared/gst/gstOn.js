// The GST on an amount before GST, both in paise.
export const gstOn = (amount, bp) => Math.round((amount * (bp ?? 0)) / 10000);
