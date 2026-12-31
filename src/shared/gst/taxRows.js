const percent = (basisPoints) => `${basisPoints / 100}%`;

// The tax lines of a bill, one set for each GST rate: "CGST @ 2.5%", "SGST @ 2.5%".
export function taxRows(lines, isInterState) {
  const rates = [...new Set(lines.map((line) => line.gst_bp))].sort((a, b) => a - b);
  return rates.flatMap((rate) => {
    const sum = (key) => lines.reduce((total, line) => total + (line.gst_bp === rate ? line[key] : 0), 0);
    return isInterState ? [{ label: `IGST @ ${percent(rate)}`, amount: sum('igst') }]
      : [{ label: `CGST @ ${percent(rate / 2)}`, amount: sum('cgst') }, { label: `SGST @ ${percent(rate / 2)}`, amount: sum('sgst') }];
  });
}
