// Prices include GST. All amounts are whole paise; gst_bp 500 means 5%.
export function calculateInvoice(lines, isInterState, roundOff = true) {
  const out = lines.map((l) => {
    const amount = l.price * l.qty - l.discount;
    if (!Number.isInteger(l.qty) || l.qty < 1 || l.discount < 0 || amount < 0) {
      throw new Error('INVALID_LINE');
    }
    const part = (bp) => Math.round((amount * bp) / (10000 + l.gst_bp));
    const igst = isInterState ? part(l.gst_bp) : 0;
    const cgst = isInterState ? 0 : part(l.gst_bp / 2);
    const sgst = cgst;
    return { ...l, taxable: amount - igst - cgst - sgst, cgst, sgst, igst, amount };
  });
  const sum = (key) => out.reduce((total, l) => total + l[key], 0);
  const exact = sum('amount');
  const total = roundOff ? Math.round(exact / 100) * 100 : exact;
  return { lines: out, totals: { taxable: sum('taxable'), cgst: sum('cgst'),
    sgst: sum('sgst'), igst: sum('igst'), round_off: total - exact, total } };
}
