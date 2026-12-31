// All amounts are whole paise; gst_bp 500 means 5%.
// gstAdded: true  = GST is added on top of the price (₹1,000 + 5% = ₹1,050)
//           false = GST is already inside the price
// The tax is worked out on the total of the bill (for each rate), not on every item. The lines keep their share
// of it: the tax on the total up to that line, minus the tax on the total before it.
export function calculateInvoice(lines, isInterState, { roundOff = true, gstAdded = false } = {}) {
  const taxOn = (value, bp, rate) => Math.round((value * bp) / (10000 + (gstAdded ? 0 : rate)));
  const before = new Map();
  const out = lines.map((l) => {
    const amount = l.price * l.qty - l.discount;
    if (!Number.isInteger(l.qty) || l.qty < 1 || l.discount < 0 || amount < 0) {
      throw new Error('INVALID_LINE');
    }
    const earlier = before.get(l.gst_bp) ?? 0;
    before.set(l.gst_bp, earlier + amount);
    const part = (bp) => taxOn(earlier + amount, bp, l.gst_bp) - taxOn(earlier, bp, l.gst_bp);
    const igst = isInterState ? part(l.gst_bp) : 0;
    const cgst = isInterState ? 0 : part(l.gst_bp / 2);
    const sgst = cgst;
    return { ...l, taxable: gstAdded ? amount : amount - igst - cgst - sgst, cgst, sgst, igst, amount };
  });
  const sum = (key) => out.reduce((total, l) => total + l[key], 0);
  const totals = { taxable: sum('taxable'), cgst: sum('cgst'), sgst: sum('sgst'), igst: sum('igst') };
  const exact = totals.taxable + totals.cgst + totals.sgst + totals.igst;
  const total = roundOff ? Math.round(exact / 100) * 100 : exact;
  return { lines: out, totals: { ...totals, round_off: total - exact, total } };
}
