import { formatPercent } from '../../utils/numbers.js';

// The tax is shown once, at the total. Only a bill with two different rates says which item has which rate.
export function MixedRate({ line, lines }) {
  if (lines.every((other) => other.gst_bp === line.gst_bp)) return null;
  return <>, GST {formatPercent(line.gst_bp)}</>;
}
