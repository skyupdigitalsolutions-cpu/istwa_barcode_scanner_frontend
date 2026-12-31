import { taxRows } from '#shared';

// Everything above the total of a bill, in the order it is printed.
export function invoiceTotalRows({ lines, totals, isInterState, gstAdded }) {
  const sum = (valueOf) => lines.reduce((total, line) => total + valueOf(line), 0);
  return [
    [gstAdded ? 'Subtotal' : 'Subtotal (with GST)', sum((line) => line.price * line.qty)],
    ['Discount', sum((line) => line.discount)],
    ['Taxable value', totals.taxable],
    ...taxRows(lines, isInterState).map(({ label, amount }) => [label, amount]),
    ...(totals.round_off ? [['Round off', totals.round_off]] : []),
  ];
}
