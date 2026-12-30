import { formatRupees } from '#shared';

export function InvoiceTotals({ totals, isInterState }) {
  const rows = [
    ['Taxable value', totals.taxable],
    ...(isInterState ? [['IGST', totals.igst]] : [['CGST', totals.cgst], ['SGST/UTGST', totals.sgst]]),
    ...(totals.round_off ? [['Round off', totals.round_off]] : []),
  ];
  return (
    <dl className="flex flex-col gap-1.5">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4 text-muted">
          <dt>{label}</dt>
          <dd className="tabular-nums">{formatRupees(value)}</dd>
        </div>
      ))}
      <div className="mt-1 flex justify-between gap-4 border-t-4 border-double border-zari pt-2 text-lg font-semibold text-ink">
        <dt>Total</dt>
        <dd className="tabular-nums">{formatRupees(totals.total)}</dd>
      </div>
    </dl>
  );
}
